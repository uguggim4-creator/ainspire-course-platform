# AInspire 5기 강의실

아임웹(ainspire.co.kr)에서 5기를 결제한 사람만 강의 영상과 강의 자료를 보는 사이트. 결제·회원가입은 아임웹에서 한다.

```bash
npm install
npm run dev
npm run build
npm run typecheck
```

- `/` 와 `/my` → 5기 강의실(`/my/courses/gen5-planning`)로 이동. 로그인이 없으면 `/login`.
- 강의실: 오른쪽 목차(1050px 이하 서랍), [강의] [강의 자료] 탭, Vimeo 영상, 이전/다음 강의.
- 강의 영상: `lib/catalog.ts`의 강의에 Vimeo 공유 링크를 `video`로 넣는다.
- 강의 자료: `lib/lesson-content.ts` (현재 4강만).
- 수강 판단: `lib/access.ts` → `../src/entitlements.mjs`.
- 데모 로그인: 개발 모드 또는 `ALLOW_PREVIEW_DEMO_LOGIN=1`인 Vercel 미리보기에서만. `demo1@example.com`(5기 결제), `010-0000-0002`(입금 대기).

지시 밖 기능은 `../docs/PROPOSALS.txt`에 적고 먼저 보고한다.
