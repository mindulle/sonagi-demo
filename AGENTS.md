# sonagi-demo — demo (UI · 모션 실험)

- **공개 표면:** https://demo.sonagi.space
- **Plane:** `DEMO`
- **저장소 이름:** `sonagi-demo` (그대로 유지)

## 역할

케이스마다 눌러 볼 수 있는 데모 하나를 두는 정적 사이트다. UI·모션 비교와 기믹 실험만 담는다.
서사·소개 문단을 넣지 않고, 라이브 쇼룸·블로그 안에 실험 라우트를 만들지 않는다.

## 이름 규칙

`lab.sonagi.space`는 내부 서비스(`*.lab.sonagi.space`)용 이름이다. 이 저장소의 도메인을 lab으로 바꾸지 않는다.
공개 이름은 계속 `demo.sonagi.space`다. 대신 `/lab`과 `/lab/...` 경로를 각각 `/`와 `...`로 308 리다이렉트하는 별칭을 둔다.

## 배포

```bash
npx wrangler deploy
```

`wrangler.jsonc`의 custom domain은 `demo.sonagi.space`다.
`worker.js`는 `/compare/variants.json`을 `https://demo.sonagi.space/...`로 읽는다. 도메인을 바꾸면 이 줄도 같이 고쳐야 한다.
