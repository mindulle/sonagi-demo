// 변주 목록은 /compare/variants.json이 정본이다. motion_variant가 새 변주를
// 배포하면 투표도 자동으로 열린다. ASSETS 조회가 실패할 때만 기본 4개로 돌아간다.
const FALLBACK = ["link", "lift", "lift-link", "fade"];
const ID_RE = /^[a-z0-9][a-z0-9-]{1,23}$/;
const CACHE_MS = 60_000;
const VOTER_RE = /^[a-zA-Z0-9_-]{8,64}$/;

let idCache = { ids: null, at: 0 };

async function variantIds(env) {
  const now = Date.now();
  if (idCache.ids && now - idCache.at < CACHE_MS) return idCache.ids;
  let ids = [];
  if (env.ASSETS) {
    try {
      const res = await env.ASSETS.fetch(
        new Request("https://demo.sonagi.space/compare/variants.json"),
      );
      if (res.ok) {
        const data = await res.json();
        ids = (data.variants || [])
          .map((variant) => variant && variant.id)
          .filter((id) => typeof id === "string" && ID_RE.test(id));
      }
    } catch {
      ids = [];
    }
  }
  if (!ids.length) ids = FALLBACK.slice();
  idCache = { ids: new Set(ids), at: now };
  return idCache.ids;
}

const json = (data, status = 200) =>
  new Response(JSON.stringify(data), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
      "access-control-allow-origin": "*",
      "access-control-allow-methods": "GET, POST, OPTIONS",
      "access-control-allow-headers": "content-type",
    },
  });

const pairKey = (a, b) => `votes:${[a, b].sort().join("|")}`;

const validPair = (a, b, ids) =>
  Boolean(a && b && a !== b && ID_RE.test(a) && ID_RE.test(b) && ids.has(a) && ids.has(b));

const countsOf = (data, a, b) => ({
  [a]: data[a] || 0,
  [b]: data[b] || 0,
  tie: data.tie || 0,
});

const totalOf = (counts) =>
  Object.values(counts).reduce((sum, n) => sum + n, 0);

async function tally(env, a, b) {
  const data = (await env.VOTES.get(pairKey(a, b), "json")) || {};
  const counts = countsOf(data, a, b);
  return { pair: { a, b }, counts, total: totalOf(counts) };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // /lab is the public alias for the experiment index. The site already
    // lives at the root, so keep one canonical URL and redirect the prefix.
    if (url.pathname === "/lab" || url.pathname.startsWith("/lab/")) {
      const target = new URL(url);
      target.pathname = url.pathname.slice(4) || "/";
      return Response.redirect(target.toString(), 308);
    }

    if (url.pathname !== "/api/vote") {
      return env.ASSETS
        ? env.ASSETS.fetch(request)
        : new Response("Not found", { status: 404 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, {
        status: 204,
        headers: {
          "access-control-allow-origin": "*",
          "access-control-allow-methods": "GET, POST, OPTIONS",
          "access-control-allow-headers": "content-type",
        },
      });
    }

    const a = url.searchParams.get("a") || "";
    const b = url.searchParams.get("b") || "";
    const ids = await variantIds(env);
    if (!validPair(a, b, ids)) {
      return json({ error: "invalid_pair" }, 400);
    }

    if (request.method === "GET") {
      return json(await tally(env, a, b));
    }

    if (request.method !== "POST") {
      return json({ error: "method_not_allowed" }, 405);
    }

    let body;
    try {
      body = await request.json();
    } catch {
      return json({ error: "invalid_json" }, 400);
    }
    const choice = body && body.choice;
    const voter = body && body.voter;
    if (!["a", "b", "tie"].includes(choice)) {
      return json({ error: "invalid_choice" }, 400);
    }
    if (!VOTER_RE.test(String(voter || ""))) {
      return json({ error: "invalid_voter" }, 400);
    }

    const key = pairKey(a, b);
    const seen = `seen:${key}:${voter}`;
    if (await env.VOTES.get(seen)) {
      return json({ ...(await tally(env, a, b)), error: "already_voted" }, 409);
    }

    const winner = choice === "tie" ? "tie" : choice === "a" ? a : b;
    const data = (await env.VOTES.get(key, "json")) || {};
    data[winner] = (data[winner] || 0) + 1;
    await env.VOTES.put(key, JSON.stringify(data));
    await env.VOTES.put(seen, "1", { expirationTtl: 60 * 60 * 24 * 30 });

    const counts = countsOf(data, a, b);
    return json({ pair: { a, b }, counts, total: totalOf(counts) });
  },
};
