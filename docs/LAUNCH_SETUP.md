# 실제 서비스 연결 순서 (사용자 작업 ↔ 개발 세션 작업)

값은 모두 `web/.env.local`에만 넣는다(GitHub에 올라가지 않음). 채팅에는 붙여 넣지 않는다.

## 1. 5기 전용 Supabase 프로젝트 — 사용자

4기 자료실·주문메일이 쓰는 프로젝트와 **다른 새 프로젝트**를 만든다.

1. https://supabase.com/dashboard → New project. 이름 예: `ainspire-5gi`, 지역 **Seoul (ap-northeast-2)**.
2. 왼쪽 **SQL Editor** → `supabase/schema.sql` 내용을 붙여 넣고 Run.
3. **Project Settings → API**에서 두 값을 `web/.env.local`에 넣는다.
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_ROLE_KEY` = `service_role` 키(공개용 anon 키 아님)

## 2. 아임웹 개발자센터 앱 — 사용자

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
