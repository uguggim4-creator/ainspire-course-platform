# 실제 서비스 연결 순서 (사용자 작업 ↔ 개발 세션 작업)

값은 모두 `web/.env.local`에만 넣는다(GitHub에 올라가지 않음). 채팅에는 붙여 넣지 않는다.

## 1. Supabase — 완료 (2026-10-29)

추가 비용을 피하려고 사용자 결정으로 **기존 ainspire 조직의 `imweb-order-mail` 프로젝트(서울)를 같이 쓴다.** 5기 표는 모두 `gen5_` 접두어로 분리(기존 표 변경 없음). `schema.sql` 실행 완료, `web/.env.local`에 URL·키 반영 완료.

(아래는 원래 안내, 참고용)

1. https://supabase.com/dashboard → New project. 이름 예: `ainspire-5gi`, 지역 **Seoul (ap-northeast-2)**.
2. 왼쪽 **SQL Editor** → `supabase/schema.sql` 내용을 붙여 넣고 Run.
3. **Project Settings → API**에서 두 값을 `web/.env.local`에 넣는다.
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` 키(공개용 anon 키 아님)

## 2. 아임웹 개발자센터 앱 — 앱 생성·주소·권한 완료 (2026-10-29)

앱 "AInspire 5기 강의실" 생성, 서비스 URL·Redirect URI 저장, 권한(사이트 정보 읽기·쓰기, 회원 읽기, 주문 읽기) 저장, `IMWEB_CLIENT_ID` 반영 완료. 남은 것: **클라이언트 시크릿**을 사용자가 앱 정보 → 클라이언트 시크릿 "보기"에서 복사해 `IMWEB_CLIENT_SECRET`에 넣기. 사이트 코드는 4단계 첫 테스트 연동 때 화면에 표시된다.

(아래는 원래 안내, 참고용)

1. https://developers.imweb.me 에 사이트 소유자 계정으로 로그인 → 앱 만들기.
2. 권한(Scope): **회원 정보 읽기**, **사이트 정보 읽기·쓰기**, **주문 읽기**.
3. 주소 두 개를 정확히 이렇게 넣는다.
   - 서비스 URL: `https://ainspire-course-platform.vercel.app/api/imweb/connect`
   - Redirect URI: `https://ainspire-course-platform.vercel.app/api/imweb/callback`
4. 발급된 값을 `web/.env.local`에 넣는다: `IMWEB_CLIENT_ID`, `IMWEB_CLIENT_SECRET`.
5. 사이트 코드(`S`로 시작, 아임웹 관리자 또는 개발자센터 테스트 연동 화면에 표시)를 `IMWEB_SITE_CODE`에 넣는다.

여기까지 끝나면 개발 세션에 "채웠어"라고 알린다.

## 3. Vercel 반영과 운영 배포 — 개발 세션

- `.env.local`의 값을 Vercel(미리보기·운영)에 옮기고 `APP_MODE=live`로 운영 배포.
- 운영 주소는 아직 Vercel 로그인으로 잠겨 있다(외부 공개 아님).

## 4. 테스트 연동 — 사용자 (Vercel에 로그인된 브라우저에서)

1. 개발자센터 → 앱 → **테스트 연동** → 본인 사이트(ainspire.co.kr) 선택 → 동의.
2. 동의 화면을 거쳐 "아임웹 연동이 완료되었습니다"가 보이면 성공.
   - 이때 서버가 아임웹 공식 절차대로 **연동완료 처리**까지 자동으로 한다.

## 5. 실제 로그인 확인 — 사용자

`https://ainspire-course-platform.vercel.app/login` 에서 아임웹에 가입된 본인 번호 → 실제 문자 → 6자리 → 강의실 입장.

## 6. 수강생에게 공개 — 사용자 결정 후 개발 세션

- Vercel 운영 주소의 접근 보호를 끄거나, 자체 도메인(예: `class.ainspire.co.kr`)을 연결한다.
- 공개 전에 Vimeo 영상을 "Vimeo에서 숨기기" + 이 사이트 도메인에서만 재생되게 바꾼다.
- 지금 접근 정책은 **아임웹 회원 전체**다. 5기 상품을 만들면 상품 번호를 알려 주고 5기 결제자만으로 좁힌다.

## 부록. 개발 세션이 SQL을 직접 실행하게 하기 (2026-10-29)

- 도구: 저장소 밖 `K:\AInspire 5기 강의\tools\sql\run.mjs` (git에 올리지 않음). `node run.mjs 파일.sql` 또는 `node run.mjs -e "SQL"`.
- 접속값: `web/.env.local`의 `SUPABASE_DB_URL` (사용자가 직접 입력, Supabase → Connect → **Session pooler** 주소). Vercel에는 넣지 않는다.
- 안전장치: `public.gen5_*` 표만 허용(주문메일 표·스키마·역할 변경은 실행 전에 막힘). 전체를 한 묶음으로 실행하고 오류가 나면 전부 되돌린다.

## 부록. 교재(5기 영상 기획) 올리기와 디자인 반영 (2026-10-29)

- 원본: `F:\Ainspire_insta\_기획강의정리\5기_학습자료\` — 원고는 `course-content/*.json`, 디자인은 `01_기획의출발점/chapter.css`·`course.css`·`hierarchy.css`(편집 안내: `편집_및_디자인_가이드.md`).
- 사이트 반영 순서:
  1. 원고나 디자인을 고친다.
  2. 교재를 다시 생성한다(가이드의 "다시 생성하기" 명령).
  3. `node "K:\AInspire 5기 강의\tools\textbook\sync.mjs"` — 바뀐 파일만 Supabase 비공개 보관함(`gen5-materials/textbook/`)에 올리고, 지운 파일은 지운다. 목차(`contents.json`)도 원고에서 다시 만든다. `--dry-run`으로 미리 볼 수 있다.
  4. 배포는 필요 없다. 사이트는 보관함에서 바로 읽는다(브라우저 캐시 최대 5분).
- 사이트: `/my/textbook/…`이 로그인 + 기획편 수강 확인 후 보관함 파일을 내려준다. 보관함은 공개 주소가 없다. "강의 자료" 메뉴에 교재 카드와 12장 목록(새 창).

  4. `node "K:\AInspire 5기 강의	ools	extbook\sync-data.mjs"` — 원고 데이터(K 정본 `기획강의기_학습자료\course-content`의 course·media·chapter JSON)를 `gen5-materials/book/`에 올린다. 사이트 안 교재 읽기(`/my/library/book/N`)가 이 데이터를 쓴다(5분 캐시). 이미지·영상은 3번이 올린 교재 폴더의 것을 쓴다.