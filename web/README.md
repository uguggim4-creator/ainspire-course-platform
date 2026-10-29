# AInspire 새 홈페이지 (골격)

Next.js 16 (App Router, TypeScript). 결제·영상·실제 회원 조회는 아직 연결되지 않았다.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run typecheck
```

## 화면

| 경로 | 내용 |
| --- | --- |
| `/` | 소개 + 강의 카드 |
| `/courses` | 강의 목록 |
| `/courses/[slug]` | 강의 상세. 수강권이 있으면 강의실 입장, 없으면 결제 준비 중 |
| `/login` | 휴대폰 번호/이메일 로그인. 지금은 개발용 데모 회원만 |
| `/my` | 내 강의 (로그인 필요) |
| `/my/courses/[slug]` | 강의실. 수강권 확인 후 차시 목록 + 영상 자리 |

## 구조

- `lib/catalog.ts` — 강의 목록. 가격·상품번호·기간은 확정 전까지 `null`.
- `lib/members.ts` — `MemberDirectory` 인터페이스와 합성 데모 회원. 실제 어댑터는 여기에 추가한다.
- `lib/access.ts` — 상위 폴더 `src/entitlements.mjs`의 `evaluateAccess`로 수강 여부를 판단한다.
- `lib/session.ts` — HMAC 서명 쿠키. 운영에서는 `AINSPIRE_AUTH_SECRET`(32자 이상)이 없으면 오류.

## 데모 로그인

`APP_MODE`가 `mock`(기본)이고 개발 모드일 때만 동작한다. 운영 빌드에서는 꺼진다.

- `demo1@example.com` — 5기(아임웹 구매는 환불, 새 사이트 구매로 수강 유지) + 4기 무기한
- `010-0000-0002` — 입금 대기만 있음 → 수강 불가

식별자 조회만으로 세션을 주는 것은 인증이 아니다. 운영 로그인은 인증번호로 소유를 확인한 뒤 세션을 발급해야 한다.
