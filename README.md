# sonagi-demo — demo

**공개 표면:** https://demo.sonagi.space · **Plane:** `DEMO` · **저장소 이름:** `sonagi-demo`

케이스마다 **눌러 볼 수 있는 데모 하나**를 두는 정적 사이트. `demo.sonagi.space`에 배포한다.
`lab.sonagi.space`는 내부 서비스용 이름이므로 이 사이트의 도메인을 lab으로 바꾸지 않는다.

## 규칙

- 케이스 하나 = 데모 URL 하나. 이미지 모음만 있는 항목은 두지 않는다.
- 각 데모는 자체 완결. 외부 API·폰트 CDN에 의존하지 않는다.
- PC·모바일 모두 동작하고, 44px 탭 타깃·12px 최소 글자·AA 대비를 지킨다.
- 데모는 증명만 한다. 서사·소개 문단을 넣지 않는다.
- 라이브 블로그·쇼룸 안에는 실험 라우트를 만들지 않는다. 실험은 여기서.

## URL 파라미터

변주를 링크로 만들 수 있다. 그래프·스크립트가 N개 변주를 렌더할 때 쓴다.

- `?role=link|lift|nudge|fade|reveal|state` — 역할. 역할마다 정본 (커브, 시간) 쌍이 다르다
- `?c=x1,y1,x2,y2` — 이징 커브. x는 0~1, y는 -0.4~1.4. 범위를 벗어나면 무시한다
- `?d=150` — 지속시간(ms). 80~400. 범위를 벗어나면 무시한다

예: `/motion/?role=lift` · `/motion/?role=link&c=0,0,1,1&d=250`

값이 없으면 역할의 정본으로 뜬다. `c`·`d`로 정본 밖 값을 강제하면 판정이 `정본 밖`으로 뜬다.

## `/lab` 별칭

실험 표면을 `/lab`으로 부르고 싶을 때를 위해 별칭을 둔다.
`/lab`과 `/lab/...`은 각각 `/`와 `...`로 **308** 리다이렉트한다. 쿼리는 보존한다.

예: `/lab` → `/` · `/lab/motion/?role=lift` → `/motion/?role=lift`

## 모션 편집

`/motion/`은 역할을 고르면 그 역할의 정본 조합인지 검사하고, 선택 즉시 모션 파일(JSON)을 보여준다. 정본 밖이면 변수 블록 대신 교정된 부품 코드와 이유를 내보낸다. `/scroll/?studio=1`은 Theatre.js로 키프레임을 만지고 `state.json`을 내려받는다.

## 변주 추가

`public/compare/variants.json`에 항목을 넣고 배포하면 끝이다. 코드 수정은 필요 없다.

```json
{ "id": "shake", "label": "SHAKE", "meta": "200ms · ease-out",
  "parts": [{ "target": "chip", "duration": 200, "ease": "out",
              "keyframes": [{ "transform": "translateX(0)" }, { "transform": "translateX(4px)" }] }] }
```

`target`은 `chip` 또는 `line`, `ease`는 같은 파일의 `eases` 키를 쓴다.
비교 보드는 게이트웨이의 `compare_motion`(MCP) 또는 `compare_motion.py`가 만든다.

## 선호도 A/B

`/preference/`는 이름을 숨긴 두 변주를 나란히 재생하고 더 자연스러운 쪽을 투표받는다. `?a=link&b=lift-link`로 쌍을 바꾼다. 표는 Cloudflare KV(`VOTES`)에 익명으로 쌓이고 `worker.js`의 `/api/vote`가 집계한다. 한 사람은 localStorage의 익명 id로 한 번만 투표한다.

## 구조

```
index.html        데모 목록
motion/index.html 모션 · 이징 비교
```

배포: `npx wrangler deploy` (Workers 프로젝트 `sonagi-demo`, custom domain `demo.sonagi.space`)
