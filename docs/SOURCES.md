# 공식 근거 자료와 확인 범위

확인 기준일: **2026-10-28 (Asia/Seoul)**

이 문서는 공개 공식 자료에서 확인한 사실과 프로젝트의 설계 판단을 구분하기 위한 출처 목록이다. 실제 운영 사이트의 연결 성공, 쓰기 성공 또는 결제 성공을 입증하지 않는다. 아래 공식 자료의 확인에는 실제 회원 데이터나 토큰을 사용하지 않았다.

## 출처를 읽는 방법

- `공식 확인`은 아래 원문에서 직접 확인한 기능·제약을 뜻한다.
- `설계 판단`은 확인된 기능을 조합한 프로젝트의 제안이다. 아임웹이 그 전체 흐름을 자동 제공한다는 뜻이 아니다.
- `미확인`은 문서상으로 결론을 내릴 수 없거나 실제 사이트 검증이 필요한 부분이다.
- URL은 조회 시점의 공개 자료다. 운영 투입 전에 관련 변경 공지와 실제 권한을 다시 확인한다.
- FAQ와 공지의 CDN `.txt` 원문 및 Swagger JSON은 아임웹 개발자 사이트가 직접 참조하는 공개 자료다. 페이지 화면에서 본문이 접혀 보이는 경우를 위해 원문 주소를 함께 적었다.

## IMW-001 — 자사 사이트의 API 사용과 앱 심사

- 공식 페이지: [API를 사용하고 싶습니다. 앱을 반드시 심사 받아야하나요?](https://developers.imweb.me/faq?idx=1)
- 공식 본문: [FAQ 원문](https://cdn.imweb.me/imweb-ground/faq/606ea6e6f040e.txt)
- 확인: API 사용과 앱 심사는 별개다. 본인 소유의 운영 사이트만 API를 사용할 때는 테스트 연동으로 사용할 수 있다. 본인 소유가 아닌 사이트를 대상으로 하는 경우 승인·심사 절차가 필요하다.
- 제한: 실제 대상 사이트가 소유 계정의 목록에 나타나는지, 앱 scope가 부여됐는지, 요청이 성공하는지는 별도 검증이다.

## IMW-002 — 운영 중인 사이트 데이터 연동

- 공식 페이지: [운영 중인 사이트 데이터 연동 등의 목적으로 API가 필요해요](https://developers.imweb.me/faq?idx=2)
- 공식 본문: [FAQ 원문](https://cdn.imweb.me/imweb-ground/faq/eaacb225eea44.txt)
- 확인: 운영 중인 자신의 사이트만 대상으로 API를 사용하면 테스트 연동으로 사용할 수 있으며, 그 목적으로 승인 요청을 누를 필요는 없다고 설명한다.
- 해석: `테스트 연동`이라는 명칭을 이유로 실제 운영 사이트의 API 사용이 금지됐다고 해석하지 않는다.

## IMW-003 — 자사 사이트 웹훅 사용 절차

- 공식 페이지: [앱 테스트 기능으로 웹훅을 받을 수 없는데 어떻게 하나요?](https://developers.imweb.me/faq?idx=22)
- 공식 본문: [FAQ 원문](https://cdn.imweb.me/imweb-ground/faq/6927a823bdb09.txt)
- 관련 가이드: [웹훅 연동 가이드](https://developers-docs.imweb.me/guide/개발-가이드-확인하기/웹훅-연동-가이드)
- 확인: 필요한 scope를 지정하고 앱 승인을 받은 다음, 본인 소유 사이트를 테스트 연동하고 연동완료로 처리해야 웹훅을 수신할 수 있다. 이벤트 수신을 위한 웹훅 사전 등록도 필요하다.
- 제한: 이 프로젝트에서 실제 앱 승인, URL 등록, 인증 검증 또는 이벤트 수신은 수행하지 않았다. 읽기 API 성공과 웹훅 성공은 별도다.

## IMW-004 — 최신 회원·그룹·주문 API 명세

- 공식 Reference: [Imweb OpenAPI](https://developers-docs.imweb.me/reference)
- 그룹 변경: [회원 그룹 변경](https://developers-docs.imweb.me/reference#tag/member-info/PUT/member-info/members/{memberUid}/groups)
- 공식 원본: [Swagger JSON](https://cdn.imweb.me/imweb-ground/swagger/swagger-spec.json)
- 조회한 JSON의 SHA-256: `b78de8f0228bf47d031ed2e9d92ec78798cca6350e169b521a84eeb3b89d3fb1`
- 확인 시점: 2026-10-28. 이 해시는 조회한 공개 명세의 식별용이며, 명세 파일을 이 저장소에 동봉하거나 영구 고정했다는 뜻은 아니다.

확인한 항목:

| 기능 | 경로·필드 | 프로젝트에서의 사용 |
| --- | --- | --- |
| 주문 읽기 | `GET /orders`, `GET /orders/{orderNo}`; `order:read` scope 이름 확인 | 아임웹 결제 내역 수집 |
| 회원 읽기 | `GET /member-info/members`, `GET /member-info/members/{memberUid}`; `member-info:read` scope 이름 확인 | 기존 회원과 새 계정 매핑 |
| 회원 식별 정보 | `memberCode`, `uid`, `email`, `unitCode`가 구분됨 | 서로 다른 식별자 역할 유지 |
| 그룹 변경 | `PUT /member-info/members/{memberUid}/groups`; `member-info:write` | 검증 완료 후 아임웹 수강 그룹 반영 |
| 단일 요청 | `unitCode`, `groupCodes` 필수 | 그룹 목록을 지정하는 기능 |
| 일괄 요청 | `memberUids` 최대 30개, `groupCodes`는 최종 적용 목록 | 이 프로젝트의 초기 검증에는 일괄 쓰기 사용을 피함 |

공개 그룹 변경 요청 schema에는 만료일·기간 필드가 없고, 확인한 회원 응답의 그룹 정보는 코드 목록이다. 기존 유료 이용권 기간 보존, 빈 배열 제거 의미, 단일 변경의 정확한 병합·교체 동작, 외부 동시 갱신 보호는 명세만으로 확정하지 않았다.

## IMW-005 — 그룹 변경과 기존 이용권 기간 주의

- 공식 도움말: [고객 그룹 지정하기](https://imweb.me/qna?mode=faq&q=314)
- 확인: 관리자 화면에서 회원 그룹을 지정·해제할 수 있다. 회원그룹 이용권을 판매하는 경우 일괄 그룹 변경 시 이용권 기간 유실을 주의하라고 안내한다. 일괄 그룹 변경은 선택한 그룹으로 갱신되므로 필요한 여러 그룹을 함께 선택해야 한다.
- 제한: 이 경고는 관리자 기능의 공식 설명이다. API에도 완전히 같은 영향이 있다고 단정하지 않는다. 실제 API의 기간 보존은 테스트해야 한다.

## IMW-006 — 최신 OAuth의 인증 주체

- 공식 가이드: [OAuth 2.0](https://developers-docs.imweb.me/guide/개발-가이드-확인하기/oauth-2.0)
- 확인: 리소스 오너는 쇼핑몰 소유자이며 앱에 데이터 접근 권한을 위임한다.
- 해석: 이 OAuth를 강의 구매자의 SSO나 외부 홈페이지 자동 로그인 기능으로 설명하지 않는다. 새 홈페이지 회원 인증과 기존 구매자 연결은 별도로 구현한다.

## IMW-007 — 기존 REST API와 새 API를 구분

- 기존 키 발급: [준비사항](https://old-developers.imweb.me/getstarted/ticker)
- 기존 회원 조회: [회원 조회](https://old-developers.imweb.me/members/get)
- 기존 회원 수정: [회원 수정](https://old-developers.imweb.me/members/patch)
- 기존 주문 조회: [주문 조회](https://old-developers.imweb.me/orders/get)
- 공식 새 문서의 이전 문서 안내: [개발자 문서 홈](https://developers-docs.imweb.me/)
- 확인: 기존 API는 API Key·Secret Key 발급 방식이며 응답 필드 이름이 최신 API와 다르다. 예를 들어 구 회원 조회는 `member_code`와 `uid`를 구분한다. 확인한 구 회원 수정 요청 항목에는 그룹과 만료일 항목이 없다.
- 제한: 새 API 경로·OAuth 권한과 구 API 자격 증명을 섞어 사용하지 않는다. 구 API의 특정 기능이 보이지 않는다는 이유로 새 API의 기능도 없다고 추정하지 않는다.

## IMW-008 — 회원그룹 이용권과 강의 접근

- 공식 도움말: [유료 멤버쉽 서비스 만들기](https://imweb.me/qna?mode=faq&q=71371)
- 관련 도움말: [인터넷 강의도 판매 가능한가요?](https://imweb.me/qna?mode=faq&q=71992)
- 확인: 회원그룹 이용권을 결제하면 지정 기간 동안 정해진 그룹에 속하며, 그 그룹에만 허용한 페이지·게시물을 볼 수 있다. 메뉴의 허용 그룹으로 접근을 제한한다. 이용권은 만료일 23:59에 만료된다고 설명한다.
- 설계 판단: 현재 강의가 이 권한 구조를 사용한다면 외부 구매자의 그룹 권한을 연결하는 방식으로 두 사이트의 수강을 구성할 수 있다.
- 제한: 실제 운영 사이트가 동일한 방식인지, 외부 LMS 등 다른 권한 체계를 쓰는지 확인하지 않았다. 영상 파일 자체의 재생 인증과 URL 회수는 별도 설계·검증 대상이다.

## IMW-009 — 2026년 호출 제한 변경

- 공식 공지: [API 3.0 호출 조건 완화 예정 안내](https://developers.imweb.me/notice?idx=16)
- 공식 본문: [공지 원문](https://cdn.imweb.me/imweb-ground/notice/75b1154e605ab.txt)
- 공지일: 2026-02-25.
- 확인: 앱 ID 단위의 호출 제한을 사이트 코드 단위로 바꾸는 내용이며, 적용 예상 시점은 2026-03-03 08:00 KST다. 기본 버킷 25, 초당 회복 2와 429 재시도 지연 안내가 있다.
- 해석: 호출 제한 단위 변경을 앱 심사 면제나 웹훅 승인 면제로 설명하지 않는다. 실제 응답 헤더와 최신 정책을 기준으로 속도를 제어한다.

## IMW-010 — 그룹 변경 API 도입 공지

- 공식 공지: [그룹변경 API, 쇼핑등급 변경 API 추가 안내](https://developers.imweb.me/notice?idx=4)
- 공식 본문: [공지 원문](https://cdn.imweb.me/imweb-ground/notice/7f2c759f1df84.txt)
- 확인: 2025-07-03 그룹 변경 API와 쇼핑등급 변경 API가 추가됐다고 공지한다. 해당 공지에서 현재 Reference의 그룹 변경 경로로 연결한다.
- 제한: API 존재의 근거이며, 기간형 이용권까지 같은 요청으로 설정할 수 있다는 근거는 아니다.

## IMW-011 — 비밀번호 백업 제외

- 공식 도움말: [회원목록 데이터(DB) 백업하기](https://imweb.me/qna?mode=faq&q=71388)
- 확인: 회원 목록은 엑셀로 내보낼 수 있지만 회원 비밀번호는 백업되지 않는다.
- 해석: 새 홈페이지에서 기존 비밀번호가 자동으로 통한다는 약속을 하지 않는다. 이메일 소유 인증, 비밀번호 설정 또는 별도 소셜 로그인 연결을 설계한다.

## IMW-012 — 개발자센터 준비·테스트 사이트 범위

- 공식 가이드: [준비하기](https://developers-docs.imweb.me/guide/준비하기)
- 공식 가이드: [프로세스 확인하기](https://developers-docs.imweb.me/guide/프로세스-확인하기)
- 확인: 특정 사이트용 서비스는 테스트 사이트 연동 범위에서 API를 사용하는 안내가 있고, 소유 계정의 사이트를 테스트 대상으로 선택하는 절차가 있다.
- 해석: 운영 중인 본인 사이트도 테스트 연동으로 사용할 수 있다는 구체적인 FAQ 설명(IMW-001, IMW-002)과 함께 읽는다. 앱스토어 공개 승인 여부와 자사 API 사용 가능 여부를 구분한다.

## IMW-013 — 디지털 상품과 그룹이용권의 주문 상태

- 공식 도움말: [주문 취소 처리하기](https://imweb.me/qna?mode=faq&q=72211)
- 확인: 비실물 상품인 디지털 상품 및 그룹이용권은 구매와 동시에 구매확정되며, 관리자가 취소·환불을 처리하는 흐름을 안내한다.
- 해석: '결제완료' 상태만 수집하여 이미 구매확정된 정상 수강생을 누락하지 않는다. 취소 접수, 취소 승인, 실제 환불은 구분한다.

## OAI-001 — 프로젝트 지침 AGENTS.md

- 공식 문서: [Custom instructions with AGENTS.md](https://learn.chatgpt.com/docs/agent-configuration/agents-md)
- 기존 문서 주소: [Codex AGENTS.md guide](https://developers.openai.com/codex/guides/agents-md)
- 확인: Codex는 작업 전에 AGENTS.md 지침을 읽는다. 프로젝트 루트부터 현재 작업 디렉터리까지의 지침 계층을 사용하며, 더 가까운 경로의 지침이 해당 범위에 적용된다.
- 패키지 적용: 루트 AGENTS.md에 목표, 읽을 문서, 명령, 권한 계산 원칙, 실제 연동 상태를 명시했다. 다른 저장소로 옮길 때는 기존 지침을 덮어쓰지 않고 병합한다.

## OAI-002 — Codex에서 폴더 열기와 CLI

- 공식 앱 안내: [Codex app](https://learn.chatgpt.com/docs/app)
- 공식 CLI 안내: [Codex CLI](https://learn.chatgpt.com/docs/codex/cli)
- 확인: 앱에서는 작업할 로컬 폴더를 열고 세션을 시작할 수 있다. CLI는 작업 디렉터리에서 시작할 수 있다.
- 제한: 이 패키지는 사용자의 컴퓨터에 Codex를 설치하거나 로그인하지 않는다. 특정 요금제, 모델 이름, 버전, 자동 승인 옵션을 강제하지 않는다. 코드 폴더와 시작 프롬프트를 제공한다.

## PAY-001 — 결제 검증의 참고 기준

- 공식 문서: [토스페이먼츠 보안 체크리스트](https://docs.tosspayments.com/reference/using-api/security-checklist)
- 확인: 비밀키를 서버에서 보관하고, 결제 이벤트를 검증하며, 결제 조회 결과와 주문·금액·상점·상태를 교차 확인하도록 안내한다.
- 적용 범위: 공급자 선정 전 참고한 검증 원칙이다. 토스페이먼츠를 실제 PG로 확정했거나 계약·승인·실결제를 완료했다는 뜻이 아니다. 선택한 PG의 정확한 승인·취소·이벤트 규칙은 별도 어댑터에서 구현한다.

## VID-001 — 영상 토큰 접근의 참고 기준

- 공식 문서: [Cloudflare Stream - Secure your Stream](https://developers.cloudflare.com/stream/viewing-videos/securing-your-stream/)
- 확인: 서명된 URL을 요구하도록 설정하면 영상 ID만으로 공개 접근하는 대신 유효한 토큰이 필요하다.
- 설계 판단: 새 사이트의 서버가 로그인과 수강권을 확인한 뒤 제한된 재생 권한을 발급하도록 설계한다. 영상 서비스를 확정하거나 실제 토큰 발급을 구현한 상태는 아니다. 이 기능을 화면 녹화 방지 또는 DRM 보장으로 해석하지 않는다.

## 이번 출처가 보장하지 않는 범위

공식 문서는 특정 운영 계정의 권한, 서비스 계약, 실제 결제·그룹 변경·영상 재생 성공을 대신하지 않는다. PG 계약·심사·수수료, 영상 요금·DRM, 선택한 프레임워크와 배포 환경은 별도 확인 대상이다. 제공자를 선택한 뒤 해당 공식 문서로 어댑터와 실연동 검증을 작성한다. 모의 데이터는 실제 거래 기록이나 공급자 검증 결과를 대신하지 않는다.
