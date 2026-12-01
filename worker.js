const VARIANTS = new Set(["link", "lift", "lift-link", "fade"]);
const VOTER_RE = /^[a-zA-Z0-9_-]{8,64}$/;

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

const validPair = (a, b) =>
  Boolean(a && b && a !== b && VARIANTS.has(a) && VARIANTS.has(b));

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
    if (!validPair(a, b)) {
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
