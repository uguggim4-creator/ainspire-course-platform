# AInspire 5기 강의실 (web)

공통 지침은 저장소 루트의 `AGENTS.md`. 여기에는 실행 방법만 둔다.

```bash
npm install
npm run dev -- --port 3105   # 로컬. APP_MODE=mock이면 데모 로그인(화면에 데모 번호 표시)
npm run typecheck
npm run build                # 교안 빌드(prebuild) 포함
node scripts/check-book.mjs  # 교재 원고 검사
```

- 로컬 EDIT: `.env.local`에 `CONTENT_EDIT=1`을 두고 `http://localhost:3105/edit`를 연다. 운영 빌드에서는 꺼진다.
- 강의 목록과 Vimeo 링크: `lib/catalog.ts`
- 교재 원고: `content/book/`, 교안: `content/guides/`
- 수강 판단: `lib/access.ts` → `../src/entitlements.mjs`
