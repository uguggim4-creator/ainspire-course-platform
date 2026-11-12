# AInspire 5기 강의실

아임웹(ainspire.co.kr)에서 5기를 결제한 사람이 강의 영상과 강의 자료(교재·교안)를 보는 사이트. 운영 주소 https://class5.ainspire.co.kr

## 에이전트 지침

Claude, Gemini, Codex가 함께 개발한다. 지침은 한 파일이다.

| 파일 | 읽는 에이전트 |
| --- | --- |
| [AGENTS.md](AGENTS.md) | **공통 지침 원본.** Codex가 직접 읽는다 |
| [CLAUDE.md](CLAUDE.md) | Claude Code. `@AGENTS.md`로 공통 지침을 불러온다 |
| [GEMINI.md](GEMINI.md) | Gemini CLI. `@./AGENTS.md`로 공통 지침을 불러온다 |

규칙을 바꿀 때는 `AGENTS.md`만 고친다. 세 도구 모두 **이 폴더에서** 실행한다.

## 문서

| 파일 | 내용 |
| --- | --- |
| [docs/WORKBOARD.md](docs/WORKBOARD.md) | 지금 누가 무엇을 하는지 (작업 전후로 적는다) |
| [docs/STATUS.md](docs/STATUS.md) | 현재 상태, 배포 안 된 변경, 최근 작업 |
| [docs/DECISIONS.md](docs/DECISIONS.md) | 결정 기록 |
| [docs/PROPOSALS.txt](docs/PROPOSALS.txt) | 지시 밖 아이디어(승인 전 보류) |
| [docs/LAUNCH_SETUP.md](docs/LAUNCH_SETUP.md) | Supabase·아임웹·Vercel 연결 순서 |
| [web/content/STYLE.md](web/content/STYLE.md) | 교재·교안 문체 기준 |
| [web/content/BOOK_EDIT.md](web/content/BOOK_EDIT.md) | 교재 원고 고치는 법 |
| [docs/reference/](docs/reference) | 아임웹 API 조사 자료 |
| [docs/archive/](docs/archive) | 시작 패키지 시절 문서 (지금 기준 아님) |

## 실행

```bash
npm test                         # 루트: 수강권 코어 테스트
cd web && npm install
npm run dev -- --port 3105       # 로컬 (데모 로그인)
```

비밀값은 `web/.env.local`에만 둔다(git 제외). 필요한 이름은 `web/.env.example`.
