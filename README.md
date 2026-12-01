# sonagi-demo

케이스마다 **눌러 볼 수 있는 데모 하나**를 두는 정적 사이트. `demo.sonagi.space`에 배포한다.

## 규칙

- 케이스 하나 = 데모 URL 하나. 이미지 모음만 있는 항목은 두지 않는다.
- 각 데모는 자체 완결. 외부 API·폰트 CDN에 의존하지 않는다.
- PC·모바일 모두 동작하고, 44px 탭 타깃·12px 최소 글자·AA 대비를 지킨다.
- 데모는 증명만 한다. 서사·소개 문단을 넣지 않는다.
- 라이브 블로그·쇼룸 안에는 실험 라우트를 만들지 않는다. 실험은 여기서.

## URL 파라미터

변주를 링크로 만들 수 있다. 그래프·스크립트가 N개 변주를 렌더할 때 쓴다.

- `?c=x1,y1,x2,y2` — 이징 커브. x는 0~1, y는 -0.4~1.4. 범위를 벗어나면 무시한다
- `?d=150` — 지속시간(ms). 80~400. 범위를 벗어나면 무시한다

예: `/motion/?c=0.16,1,0.3,1&d=250`

값이 없거나 잘못되면 정본(골든스냅 토큰 · 150ms)으로 뜬다.

## 변주 추가

`public/compare/variants.json`에 항목을 넣고 배포하면 끝이다. 코드 수정은 필요 없다.

```json
{ "id": "shake", "label": "SHAKE", "meta": "200ms · ease-out",
  "parts": [{ "target": "chip", "duration": 200, "ease": "out",
              "keyframes": [{ "transform": "translateX(0)" }, { "transform": "translateX(4px)" }] }] }
```

`target`은 `chip` 또는 `line`, `ease`는 같은 파일의 `eases` 키를 쓴다.
비교 보드는 게이트웨이의 `compare_motion`(MCP) 또는 `compare_motion.py`가 만든다.

## 구조

```
index.html        데모 목록
motion/index.html 모션 · 이징 비교
```

배포: `npx wrangler pages deploy . --project-name sonagi-demo --branch main`
