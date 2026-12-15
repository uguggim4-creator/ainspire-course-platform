# 작업 보드

에이전트(Claude, Gemini, Codex)가 같은 파일을 동시에 고치지 않도록, 일을 시작할 때 "진행 중"에 한 줄 적고 그 줄만 바로 커밋한다. 끝나면 줄을 지우고 `docs/STATUS.md` "최근 작업"에 결과를 적는다. 규칙 전체는 `AGENTS.md` 4장.

다른 에이전트가 잡은 파일·폴더는 그 줄이 지워질 때까지 고치지 않는다. 줄이 오래 남아 있으면(하루 이상) 사용자에게 확인한다.

## 진행 중

| 에이전트 | 할 일 | 파일·폴더 | 가지 | 시작 |
| --- | --- | --- | --- | --- |
| Claude | 5기 결제자 자동 안내 메일(10분마다) | `web/lib/welcome-mail.ts`, `web/lib/mail.ts`, `web/lib/imweb.ts`, `web/app/api/jobs/`, `web/vercel.json`, `supabase/schema.sql` | main | 2026-12-15 |

## 다음에 할 일 (사용자가 정한 것만)

