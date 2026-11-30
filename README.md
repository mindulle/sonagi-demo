# sonagi-demo

케이스마다 **눌러 볼 수 있는 데모 하나**를 두는 정적 사이트. `demo.sonagi.space`에 배포한다.

## 규칙

- 케이스 하나 = 데모 URL 하나. 이미지 모음만 있는 항목은 두지 않는다.
- 각 데모는 자체 완결. 외부 API·폰트 CDN에 의존하지 않는다.
- PC·모바일 모두 동작하고, 44px 탭 타깃·12px 최소 글자·AA 대비를 지킨다.
- 데모는 증명만 한다. 서사·소개 문단을 넣지 않는다.
- 라이브 블로그·쇼룸 안에는 실험 라우트를 만들지 않는다. 실험은 여기서.

## 구조

```
index.html        데모 목록
motion/index.html 모션 · 이징 비교
```

배포: `npx wrangler pages deploy . --project-name sonagi-demo --branch main`
