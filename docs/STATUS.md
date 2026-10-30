# 현재 작업 상태

기록일: 2026-10-28 (Asia/Seoul). 패키지 버전: 0.1.0.

## 운영 목표

아임웹과 새 홈페이지에서 각각 결제받고, 어느 쪽에서 구매해도 연결된 동일 회원이 해당 강의를 양쪽에서 수강한다. 결제·환불의 원본은 거래가 발생한 채널에 남기고, 공통 수강권으로 접근을 연결한다.

## 완료한 범위

| 항목 | 상태와 실제 결과 |
| --- | --- |
| 개발 문서 | P0-P7 계획, 구조, 결정 기록, 공식 출처, 인수 시나리오 20개 작성 |
| Codex 시작 설정 | AGENTS.md, CODEX_START.md, README.md, IDE 작업공간 파일 작성 |
| 수강권 계산 | 회원·강의별 유효 권한의 OR, 시작 포함·종료 제외, 명시적 무기한 지원 |
| 상태 처리 | 메모리 내 모의 원장, 이벤트 중복 제거, 역순 revision 무시, 충돌 검출 |
| 그룹 반영 계획 | 관리 대상 그룹만 계산하고 나머지 그룹을 보존하는 dry-run 함수 |
| 자동 테스트 | 권한·상태 사례 19개 + 그룹 계획 사례 10개, 총 29개 직접 실행 통과 |
| 설정 양식 | 상품 대응표와 검증 근거 양식. 실제 식별값·토큰 없음 |
| 로컬 개발 도구 | doctor, check, test, demo 명령 제공. 외부 npm 의존성 없음 |

## 검증 기록

실행 환경은 Node.js 24.22.1, npm 11.9.0이다. 프로젝트 지원 기준은 Node.js 22 이상이다. 모든 실행은 합성 데이터와 로컬 파일만 사용했다.

| 명령 | 결과 | 확인 범위 |
| --- | --- | --- |
| `node test/entitlements.test.mjs` | 19개 통과 | 권한 계산, 환불, 시각 경계, 중복·역순 상태 |
| `node test/group-plan.test.mjs` | 10개 통과 | 그룹 보존·추가·회수 계획, 입력 검증, dry-run 제한 |
| `npm run doctor` | 통과 | 필수 파일과 Node.js 버전, 실제 연동 미구현 표시 |
| `npm run check` | 통과 | JavaScript 구문과 JSON 파싱 |
| `npm test` | 통과 | Node 테스트 러너가 두 테스트 파일을 성공 실행 |
| `npm run demo` | 통과 | 두 구매 중 한 건 환불 후 권한 유지 및 그룹 변경 계획 |

이 실행 환경의 `node --test` 출력은 파일 단위로 2개 성공을 표시했다. 위 29개 사례 수는 각 테스트 파일을 직접 실행한 출력으로 별도 확인했다. 인수 문서의 AT-01~AT-20 전부가 통과했다는 뜻은 아니다. 계정 연결·주문 수집·재시도 같은 일부 로컬 시나리오도 후속 구현 대상이다.

## 미완료와 실환경 검증

- 실제 새 홈페이지 화면, 로그인, 본인 확인과 계정 연결
- 영속 데이터베이스, 주문 수집 어댑터, 작업 큐와 재시도·정기 대조
- PG 선정·계약·승인·환불 연동
- 아임웹 실제 회원·주문 조회와 그룹 쓰기
- 기존 유료 이용권의 만료 시각 읽기·보존 및 외부 권한 회수 실증
- 영상 호스팅 선정, 재생 토큰, 직접 영상 접근 통제
- 기존 수강생 이전, 배포, 운영 모니터링

`config/imweb-capability-evidence.example.json`의 실환경 확인은 모두 미실행이다. 순수 함수 테스트 통과로 이 양식의 `passed`를 바꾸지 않았다. `.env.example`의 값만 바꿔도 실제 연동이 작동하는 구조가 아니다. 현재 live API 어댑터 자체가 없다.

## 다음 작업: P0부터 시작

1. 기존 홈페이지 코드가 있다면 구조를 먼저 확인하고 이 코어의 적용 위치를 결정한다.
2. 실제 강의·상품·그룹과 수강기간을 `config/courses.example.json`의 구조에 맞춰 정리한다. 실제 설정은 예시 파일과 분리한다.
3. 아임웹 소유 사이트의 개발자센터 연결을 준비하고, 읽기 범위에서 회원·주문 응답과 식별값을 확인한다.
4. 키 없이 진행할 수 있는 주문 정규화 인터페이스, 모의 응답, 실패 시나리오를 구현한다.
5. 별도 테스트 회원의 그룹 추가·회수·기존 기간 보존을 `docs/IMWEB_VALIDATION.md` 순서로 실증한다. 실제 변경은 대상·범위가 정해진 단계에서 수행한다.

양쪽 자동 수강의 주요 출시 조건은 **아임웹 그룹 변경 시 기존 그룹과 유료 이용기간을 보존하고 외부 권한만 안전하게 회수할 수 있는지**다. 이 조건을 검증하지 못하면 해당 방향의 자동 연동은 완료로 표시하지 않는다.

## 후속 세션 기록

실제 작업 후 날짜, 과업 ID, 변경 파일, 검증 명령·결과, 남은 입력, 다음 과업을 추가한다. 고객 개인 정보와 비밀 토큰은 기록하지 않는다.

| 날짜 | 과업 | 구현·검증 | 다음 단계 |
| --- | --- | --- | --- |
| 2026-10-28 | 시작 패키지 | 문서·도메인 코어·29개 로컬 사례 | P0 상품 대응과 읽기 API 준비 |
| 2026-10-28 | 새 홈페이지 골격 (Claude Code) | `web/`에 Next.js 16 앱 추가: 소개(`/`), 강의 목록(`/courses`), 강의 상세(`/courses/[slug]`), 로그인(`/login`, 개발용 데모 로그인만), 내 강의(`/my`), 강의실(`/my/courses/[slug]`, 영상 자리만). 수강 판단은 `src/entitlements.mjs`의 `evaluateAccess` 사용. 강의 제목·커리큘럼은 5기 통합안·4기 자료에서 가져왔고 가격·상품번호·기간은 null(미정). `next build`·`tsc --noEmit` 통과, 브라우저에서 로그인 실패/성공, 환불+재구매 회원 수강 유지, 입금 대기 회원 차단, 무료 강의 공개, `next=//외부주소` 리다이렉트 차단, 375px 폭 확인. 결제·영상·실제 회원 조회·인증번호 없음 | 실제 상품 대응표(P0), 회원 조회 어댑터(4기 자료실의 아임웹 v2 주문 조회 재사용 검토), 인증번호 로그인, DB·호스팅 결정 |
| 2026-10-28 | 사실 확인 (Claude Code) | Node 24.15.0에서 doctor·check(12파일)·test(29/29)·demo 통과. 아임웹 FAQ(IMW-001~003)·공지(IMW-009·010) 원문 대조 일치, Swagger JSON SHA-256이 SOURCES.md 기록과 일치, 그룹 PUT 스키마(`unitCode`·`groupCodes` 필수, 만료 필드 없음)·일괄 최대 30건·회원 응답 `memberCode`/`uid` 구분 확인. imweb.me 도움말(IMW-005·008·011·013)은 미대조. 실연동 없음 | 새 홈페이지 기술 구성 결정(D08) 후 제작 착수 |

## 2026-10-28 디자인 베리에이션 5종

- 사용자 요청에 따라 인증 개발 대신 강의실·학습자료 디자인 비교 시안 제작.
- 최종본: `design/design-variations-20261028/index.html` 및 A~E 5개 화면, 공통 CSS/JS. 동일한 5기 4강 내용을 극장형·노트형·목차형·단계형·스튜디오형으로 구성.
- 학습자료도 비교형·워크북·목차 탐색형·순차 진행형·편집형으로 변형. 자료 검색, 실습 메모 브라우저 저장, 완료 표시 제공.
- 자료 내용은 `기획강의/5기_기획강의_통합안.md` 4강 주제 기반 새 공개 디자인 샘플. 실제 유료 교안·영상, 개인정보·비밀값 미포함. 영상 연결 없음.
- 기존 `mockups/`에서 외부 동시 변경이 발견되어 덮어쓰기를 중단하고 전용 폴더로 분리. 이번 결과 확인은 위 최종본 사용.
- 실행: 루트 `npm run check` 통과, `npm test` 29/29 통과. web `npm run typecheck`, `npm run build` 통과. 디자인 JS `node --check` 통과.
- 화면 검증과 근거: `docs/design-qa/final/` 및 QA 보고서 참조. 운영 배포·실제 영상 재생 검증은 하지 않음.
- 다음: 사용자 시안 선택 후 해당 디자인을 실제 Next.js 화면에 적용. 인증·PG·영상 연동은 기존 인계의 후속 과업으로 유지.

## 2026-10-28 사용자 디자인 확정 — A안 Focus Theater

사용자가 강의실·학습자료 디자인으로 **A안 Focus Theater**를 선택했다.
- 기준 파일: `design/design-variations-20261028/a-focus-theater.html`
- 공통 구현: 같은 폴더의 `mockups.css`, `mockups.js` (`data-theme="a"`).
- 강의실: 어두운 보라 톤, 넓은 영상, 오른쪽 목차, 집중 모드, 개인 노트.
- 학습자료: 동일한 어두운 톤, 개념·적용 예시를 나란히 비교하고 하단에서 실습 작성.
- 다음 작업: 이 디자인을 실제 Next.js 강의실 및 학습자료 화면에 적용. 현재 HTML은 디자인 샘플이며 영상·운영 연동 구현 완료를 뜻하지 않는다.
- 기존 `design/mockups/`는 다른 Claude 세션의 동시 변경이 관찰되어 이번 선택 기준에서 제외한다. 다른 세션은 위 전용 폴더를 기준으로 이어서 작업한다.

## 2026-10-28 A안 Focus Theater 실제 화면 적용 (Claude Code)

- 강의실 `/my/courses/[slug]`를 A안으로 교체: 넓은 영상(일러스트 포스터, 영상 연결 전 표시), 오른쪽 COURSE MAP 목차(1050px 이하에서는 오른쪽 서랍), 집중 모드(⛶, Esc로 해제), 학습 완료 표시, 이전/다음 강의, TODAY'S QUESTION + 개념 3개, LEARNING KIT(검색), 나의 연출 노트.
- 학습자료: `<dialog>` 모달. 핵심 개념(READ)과 적용 예시(OBSERVE)를 2열로 나란히, 아래 전체 폭으로 직접 써보기(MAKE IT YOURS: 과제, 답변, 체크). 모바일은 1열.
- 내용: `web/lib/lesson-content.ts`. 5기 4강만 작성(통합안 4강 본문에서 요약: 얼굴 조명 3종, 하드/소프트, 대비 3종, 켈빈 색온도, 필름 룩, 과제 2개). 다른 강은 "학습자료 준비 중" 빈 상태.
- 전체 사이트 색을 A안 팔레트로 통일(`app/globals.css`), 로고 `AInspire CLASS / 05`.
- 노트·실습 답변·완료 표시는 **브라우저 localStorage에만 저장**(`web/lib/local-store.ts`). 기기 간 동기화 없음. DB 결정 후 서버 저장으로 교체 필요.
- 검증: `tsc --noEmit`, `next build`, 루트 `npm run check`(20파일), `npm test` 29/29 통과. 브라우저(데모 회원)에서 1440px 오른쪽 목차, 자료 모달 열기·2열 배치·포커스 이동·답변 저장·닫은 뒤 포커스 복귀, 완료 표시(1/10, 목차 ✓), 집중 모드 켜기/Esc 해제, 5강 빈 상태, 375px 가로 넘침 없음·목차 서랍 확인. 콘솔 오류 없음.
- 개발 중 발견·수정: React 개발 모드의 effect 재실행 때 dialog cleanup의 `close()`가 모달을 즉시 닫던 문제.
- 남은 것: 실제 영상 재생, 4강 외 학습자료 내용, 노트 서버 저장.

## 2026-10-29 시안 폴더 배포 제외

- `web/public/mockups/`, `web/public/design-variations-20261028/`를 `design/` 아래로 이동(삭제 없음). `design/fonts/`에 Paperlogy 사본을 두어 정적 서버로 볼 때 글꼴 유지. 보는 방법은 `design/README.md`.
- 문서 경로(HANDOFF, DECISIONS, STATUS, design-qa/README) 갱신.

## 2026-10-29 git·GitHub·Vercel 미리보기 (Claude Code)

- git 저장소 생성, 비공개 GitHub `uguggim4-creator/ainspire-course-platform`(main)에 push. `.env`·`node_modules`·`.next`·`.vercel`·`docs/design-qa/**/*.png`(25MB) 제외. 올리기 전 비밀키·전화번호·이메일 패턴 검사 통과.
- Vercel 프로젝트 `ainspire-course-platform`(scope `wookjongs-projects`, 계정 uguggim4). Root Directory `web`, Node 22.x, framework nextjs. GitHub 연동은 하지 않았고 CLI로 배포.
- **배포 보호: 모든 배포(운영 포함)에 Vercel Authentication** (`ssoProtection.deploymentType = all`). 로그인하지 않은 접근은 302로 Vercel 로그인 화면.
- Preview 환경변수만 설정: `APP_MODE=mock`, `ALLOW_PREVIEW_DEMO_LOGIN=1`, `AINSPIRE_AUTH_SECRET`(sensitive, 무작위 생성, 출력·저장 안 함). Production 환경변수는 없음 → 운영 배포는 데모 로그인 꺼짐(확인함).
- 미리보기: `https://ainspire-course-platform-6xwrfhxdk-wookjongs-projects.vercel.app` (READY, 데모 로그인 표시 확인).
- 사고 기록: 첫 `vercel deploy`가 `main` 브랜치라 **production**으로 나갔고, 당시 보호 설정(`all_except_custom_domains`)에서 `ainspire-course-platform.vercel.app`이 몇 분간 공개(200)였다. 노출된 것은 소개·강의 목록·데모 로그인 꺼진 로그인 화면뿐(비밀값·유료 콘텐츠 없음). 보호를 `all`로 바꿔 302 확인.
- 앞으로: CLI 배포는 반드시 `vercel deploy --target preview`. 운영 배포(`--prod`)와 커스텀 도메인 연결은 인증번호 로그인 이후 사용자 확인 후.
- 2026-10-29 Vercel 프로젝트를 팀 `ainspire`(Pro)로 이전(transfer API). Root `web`, Node 22.x, 보호 `all`, Preview 환경변수 3개 그대로 유지 확인. 로컬 링크도 `ainspire/ainspire-course-platform`로 갱신. 새 미리보기: `https://ainspire-course-platform-14108vzj5-ainspire.vercel.app` (READY, 비로그인 302, 데모 로그인 표시). 예전 `wookjongs-projects` 주소의 미리보기는 더 이상 쓰지 않는다.

## 2026-10-29 강의/강의 자료 분리, 모바일, Vimeo (Claude Code)

- 폰트: Paperlogy를 `next/font/local`로 로드(`web/app/fonts/`). 응답 `Link` 헤더로 preload, `display: block`이라 대체 글꼴이 먼저 보이지 않음. Vercel 미리보기에서 헤더 확인.
- 강의실을 **강의 / 강의 자료** 탭으로 분리(`?tab=materials`). 강의 탭: 영상, 이전/다음, 오늘의 질문, 노트. 강의 자료 탭: 학습자료 목록(검색, 모달). 탭은 헤더 아래 고정.
- 영상: 강의마다 Vimeo 공유 링크를 `lib/catalog.ts`의 `video`에 그대로 넣으면 `lib/video.ts`가 플레이어 주소로 바꿔 iframe으로 재생. 첫 영상 `vimeo.com/1213775307`(Vimeo 제목 "8-1", 포스터 "AInspire 4기강의 8주차 – 포트폴리오 웹페이지 만들기")을 4기 강의 `w8-1`에 연결.
- 모바일: 영상 화면 꽉 채움(375px에서 375×211), 탭 반반, 터치 영역 확대, 가로 넘침 없음 확인. 1440px 오른쪽 목차와 영상 확인. 콘솔 오류 없음.
- 주의: Vimeo 영상은 지금 링크가 있으면 누구나 볼 수 있는 상태로 보인다(oEmbed 공개 응답). Vimeo에서 "Vimeo에서 숨기기" + 임베드 허용 도메인 제한을 설정해야 실제로 결제자만 볼 수 있다.

## 2026-10-29 5기 전용·컴팩트 정리 (Claude Code)

- 운영 구조 변경 반영(DECISIONS 참조): 결제·가입은 아임웹만, 새 사이트는 아임웹 5기 결제자 전용 강의실.
- 뺀 것(→ `docs/PROPOSALS.txt` A1~A9): 소개·강의 목록·상세·내 강의 페이지, 4기·CineGuide, 나의 연출 노트, 학습 완료·진도, 집중 모드, 오늘의 질문 요약, 자료 모달의 직접 써보기, 자료 검색, 목차의 영상 표시. 4기 테스트 영상 제거.
- 남긴 것: 로그인, `/`·`/my` → 5기 강의실로 이동, 목차, 강의/강의 자료 탭, Vimeo 영상(강의별 `video`), 이전/다음, 자료 모달(핵심 개념·적용 예시 2열). 결제 미확인 회원에게는 ainspire.co.kr 안내 문구.
- 검증: `next build`, `tsc`, `npm run check`, `npm test` 29/29 통과. 브라우저 1440px·375px(가로 넘침 없음), 자료 모달 열림 확인.

## 2026-10-29 휴대폰 인증번호 로그인 (Claude Code)

- `/login`: 휴대폰 번호 → 인증번호 받기 → 6자리 입력 → 5기 강의실. 아임웹 회원 번호에만 발송(임의 번호로 문자 남용 방지). 이메일 로그인 제거.
- `web/lib/otp.ts`: 코드는 HMAC으로만 저장, 5분 만료, 5회 틀리면 잠금, 1회용, 재발송 60초·시간당 5회. Node로 규칙 직접 실행해 확인.
- `web/lib/sms.ts`: 발송 업체 미연결. 데모 모드에서는 인증번호를 화면에 표시.
- 세션 360일(한 번 인증하면 그 기기에서 유지). 수강 권한은 매 페이지 다시 판단.
- 브라우저 확인: 비회원 번호 거절, 틀린 번호 안내, 맞는 번호로 강의실 입장.
- 남은 것: 문자 발송 업체 연결(발신번호 등록), 인증번호 저장소를 Redis 등 공유 저장소로(서버리스 인스턴스 간 메모리 공유 안 됨 → 지금 Vercel 미리보기에서 가끔 "만료"가 날 수 있음), 아임웹 회원·주문 조회 어댑터(callnum → memberCode → orders).
- 2026-10-29 로그인 화면을 실제 레퍼런스 기준으로 교체(A안 색으로 변형): 1단계 쿠팡 "휴대폰번호 로그인"(안내 문구, 아이콘 있는 번호 칸, 인증번호 발송 버튼 하나), 2단계 Clerk·Untitled UI·다크 "Ada" 인증 카드(아이콘 타일, 강조된 번호, 6칸 입력, 재전송(남은 초), 취소/확인). 6칸은 자동 이동·지우기 이동·붙여넣기·문자 자동완성(one-time-code) 지원. 네이버는 내장 브라우저에서 열 수 없었고, 각 사이트의 인증번호 입력 화면은 실제 번호로 문자를 받아야 보여 직접 확인하지 못함.
- 2026-10-29 문자 발송 연결(통역사 명세, 사용자 확인): `web/lib/sms.ts`가 네이버 클라우드 SENS(서명 v2)로 "[AInspire] 인증번호 ○○○○○○" 발송. 키 4개는 Fraverse(I:\dev\API_connector)의 것을 `web/.env.local`(git 제외)에만 복사, 값은 출력·커밋하지 않음. 빈 수신자 요청으로 인증 통과(400) 확인 → 키·서비스 ID 유효, 잔액은 미확인. 데모 번호는 실제 발송 없이 화면 표시 유지. 실제 휴대폰 테스트는 `.env.local`의 `LOGIN_TEST_PHONES`에 번호를 넣으면(개발 모드에서 5기 결제자로 취급) 가능. Vercel 환경변수·배포는 변경하지 않음.

## 2026-10-29 실제 서비스 수준 연결 (Claude Code)

- Vercel 환경변수: NCP SENS 키 4개(미리보기·운영), 운영 `AINSPIRE_AUTH_SECRET`(무작위). 값 미출력.
- `web/lib/imweb.ts`: 아임웹 OpenAPI OAuth(인가 → 토큰, 401 시 refresh, 동시 갱신 시 한 번만 저장), `/site-info`로 사이트 코드 확인 후 연동완료 처리, `callnum`으로 회원 검색(숫자·하이픈 두 형식).
- `/api/imweb/connect`(서비스 URL), `/api/imweb/callback`(Redirect URI): state 쿠키로 CSRF 방지, `IMWEB_SITE_CODE`가 아닌 사이트는 거절.
- `web/lib/supabase.ts` + `supabase/schema.sql`: 인증번호·발송 기록·아임웹 토큰 저장(RLS on, service role만). Supabase가 있으면 인증번호를 여기 저장, 운영에서는 Supabase 없이 동작 거부.
- `APP_MODE=live`: 아임웹 회원이면 입장(임시 정책), 페이지마다 10분 캐시로 회원 존재 재확인, 아임웹 장애 시 직전 확인 유지. 로그인 단계의 아임웹·Supabase 오류는 "잠시 연결이 원활하지 않아요" 안내.
- 가입 안 된 번호 안내: "이 번호로 아임웹(ainspire.co.kr)에 가입한 회원이 없습니다."
- 사용자 작업 대기: `docs/LAUNCH_SETUP.md` 1·2단계(아임웹 클라이언트 시크릿). 실제 아임웹 응답 형식(토큰 요청 형식, 회원 목록 구조)은 연결 후 첫 테스트에서 확인 필요.
- 2026-10-29 아임웹 실제 연동 완료: 개발자센터 앱 "AInspire 5기 강의실"(사이트·회원 읽기, 주문 읽기), 사이트 코드 `S20250304431b34daf529f`. OAuth 콜백으로 토큰이 Supabase `gen5_imweb_tokens`에 저장되고 연동완료 처리됨. 회원 목록 API 200, 회원 1,724명, `callnum`은 하이픈 없는 숫자 형식 확인. Vercel 운영(APP_MODE=live)·미리보기(mock) 환경변수 반영, 운영 배포(아직 Vercel 로그인 보호). 남은 것: 사용자 본인 번호로 운영 주소 실제 문자 로그인 확인, 공개 전 클라이언트 시크릿 재발급(채팅 노출됨), 보호 해제·도메인·Vimeo 공개 범위.
- 2026-10-29 사용자 확인: 운영 주소에서 본인 번호로 실제 문자 수신 → 인증 → 5기 강의실 입장 성공(아임웹 실제 회원 조회 + SENS + Supabase 저장소 전 구간).

## 2026-10-29 운영 열람 규칙 + 2안 틀 적용 (Claude Code)

- 아임웹 그룹 조회 확인: `GET /member-info/groups` 12개(2기~4기, 기획 파트 등). **5기 그룹은 아직 없음.** 회원 정보의 `group`에 그룹 코드 배열, 주문 상품의 `groupPassCode`에 그 상품이 주는 그룹 코드가 들어오는 것 확인(4기 상품 3종 = 4기 그룹 3종, 365일).
- `lib/members.ts`: 전체 회원 허용 정책 제거 → 그룹 소속 확인 + 결제일(없으면 첫 확인 시각)부터 360일. `lib/imweb.ts` `getMember`, `firstPaidGroupPass`. `lib/access.ts` `partStatuses`(편별 열림·만료일, 요청당 캐시).
- `lib/notices.ts` + `supabase/schema.sql`에 `gen5_access_starts`, `gen5_notices` 추가. **아직 Supabase에서 실행 안 함** → 실행 전에는 공지가 비어 보이고 live 열람이 막힌다.
- 화면: 2안 앱 틀(`components/frame/`), 홈 탭 대시보드(`/my`, 첫 화면), 강의실 2안(편별 목록·잠긴 편·편을 넘는 이전/다음), 강의 자료(`/my/library`). FAQ·질문하기·오픈채팅은 주소가 생기면 `SITE_LINKS`에 넣는 순간 메뉴에 나타난다.
- 검증: `npm run check` 0 오류, `npm test` 통과, `tsc` 통과. 로컬 mock에서 데모 계정 로그인 → 홈 → 강의실 → 강의 자료, 휴대폰 폭 확인. live 그룹 판정은 5기 그룹이 없어 실회원으로는 미검증.
- 운영 배포 안 함(운영은 아직 이전 코드 = 전체 회원 허용).
- 5기 그룹 "5기 강의 수강생"(g20261029d88221d84b922)을 기획편에 연결 완료. `gen5_access_starts`·`gen5_notices` 생성 완료(Supabase SQL Editor, 크롬). 시험 공지 1건으로 대시보드 표시 확인 후 숨김(hidden=true). 남은 일: 운영 배포.

## 2026-10-29 이어서 보기 (Claude Code, 사용자 승인)

- `gen5_watch_progress`(회원·강·위치·길이·시각) 생성 — 로컬 SQL 도구로 실행.
- `components/classroom/VimeoPlayer.tsx`: Vimeo Player API로 재생 중 10초마다 + 멈춤·이동·끝·화면 닫기(sendBeacon) 때 `/api/progress`에 저장, 강을 열면 저장 위치부터 재생(95% 이상이면 처음부터). `/api/progress`는 로그인 + 그 강의 편이 열린 회원만 저장(아니면 401/403).
- 대시보드 "이어서 보기" 카드(최근 강·위치·진행 막대).
- 검증(로컬 mock, 테스트 영상 = 기획편 1강): 12:34까지 재생·멈춤 → 표에 저장 확인 → 새로 열면 12:33부터, 안내 문구·대시보드 카드 표시 → 95% 넘긴 값으로 바꾸면 처음부터·카드 사라짐 → 로그인 없이 저장 요청 401. 시험 데이터 삭제.

## 2026-10-29 교재를 강의 자료에 연결 (Claude Code)

- 사용자 결정: 교재(12장, 에디토리얼 디자인)를 디자인 그대로, 강별 연결 없이 "강의 자료"에 통째로. 디자인은 나중에 바꿀 예정 → 다시 생성 + `tools/textbook/sync.mjs`로 반영(배포 불필요). 순서는 `docs/LAUNCH_SETUP.md` 부록.
- Supabase Storage 비공개 버킷 `gen5-materials` 생성, 교재 134개 파일(32.7 MB) 업로드. 공개 주소·키 없는 접근 모두 차단 확인.
- `/my/textbook/[[...path]]`: 로그인 + 기획편 열림 확인 후 보관함 파일 전달(형식은 확장자로 지정 — 보관함은 HTML을 text/plain으로 줌). 영상 구간 요청(Range) 전달. 로그인 없으면 로그인으로, `..` 경로 404.
- 검증(로컬 mock): 1장 화면·이미지 4개·CSS 3개·Paperlogy 글꼴·7장 페이지 정상, 콘솔 오류 없음. 강의 자료 화면에 교재 카드 + 부별 12장 목록.

## 2026-10-29 운영 배포 (Claude Code, 사용자 승인)

- 사용자 승인: "그룹 기반 열람 실제로 적용되도 돼, 우리만 이 홈페이지 링크 아는 거니까".
- 미리보기 `ainspire-course-platform-mnk3xbws0-ainspire.vercel.app` 빌드 성공 → `/login` 200, `/my`·`/my/textbook` 로그인 요구(307), `/api/progress` 401.
- 운영 `ainspire-course-platform.vercel.app`(배포 `…-oa0iekzpz-…`) READY. Vercel 로그인 잠금 유지(302), 운영 로그인 화면에 데모 안내 없음, 교재 로그인 요구 확인.
- 운영 열람 규칙이 이제 실제로 적용됨: 아임웹 그룹 "5기 강의 수강생" 회원만 기획편·교재·이어서 보기. 그룹 밖 회원은 로그인은 되지만 "아직 열린 편이 없어요".
- GitHub(origin/main)은 아직 d849436 — 이후 커밋은 push 안 함.

## 2026-10-30 편 10개 골자
- 5기 = 1강~9강 + 시크릿강의, 각각 한 편(사용자 결정). `lib/catalog.ts` `parts`에 10편: 1강 기획편(기존 강의·교재·그룹 그대로, id `gen5-planning`), 2강 영상 기본편(`gen5-basic`), 3강~9강(`gen5-part3`~`9`), 시크릿강의(`gen5-secret`).
- 강의가 아직 없는 편은 `isPreparing` = 준비 중: 홈 "내 편 현황"에 🔒 + "공개 예정", 강의실 목록에 "🔒 준비 중"(아임웹 신청 링크 없음). 강의 자료 탭은 자료가 생긴 편만 버튼이 나옴(기존 규칙).
- 남은 일: 영상 기본편 원본 자료(강 목록·교재)와 아임웹 그룹, 3강~9강·시크릿 편 이름. 기획편 안의 강 번호(1강~9강·특강)가 편 이름 "N강"과 겹침 → 표기 정리 필요.
- 운영 배포: 2026-10-30 강의 자료 카드형까지(2ed4992). 이 골자는 로컬 확인만.
