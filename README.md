# AInspire 강의 병렬 운영 - Codex 시작 프로젝트

**목표:** 아임웹과 새 홈페이지에서 각각 결제받고, 어느 쪽에서 구매해도 연결된 같은 회원이 해당 강의를 양쪽에서 수강한다.

작성일: 2026-10-28 (Asia/Seoul) · 패키지 버전: 0.1.0

## 지금 준비된 것

- 운영·개발 실행 계획과 단계별 인수 기준
- Codex 프로젝트 지침 `AGENTS.md`와 시작 프롬프트 `CODEX_START.md`
- 아임웹 공식 API 기능·제약을 구분한 실증 절차
- 외부 의존성 없이 실행하는 수강권 계산·중복/오래된 상태 처리 코어
- 실제 API를 호출하지 않는 그룹 변경 계획 계산과 테스트
- 설정 예시, 로컬 준비 확인 명령, 현재 작업 상태 문서
- `web/`: 새 홈페이지 골격 (Next.js 16 — 소개·목록·상세·로그인·내 강의·강의실, 개발용 데모 로그인). 사용법은 [web/README.md](web/README.md), 인계 내용은 [docs/HANDOFF.md](docs/HANDOFF.md)

이것은 개발 시작 프로젝트다. 실제 홈페이지, 로그인, 영속 데이터베이스, 결제·환불, 아임웹 운영 권한 변경, 영상 서버, 배포가 완료된 제품은 아니다. 로컬 테스트 통과와 운영 API 검증을 구분한다.

## 1. 로컬 실행

Node.js 22 이상과 npm이 필요하다. 이 패키지는 외부 npm 의존성이 없으므로 별도 설치 없이 실행할 수 있다.

```bash
npm run doctor
npm run check
npm test
npm run demo
```

`doctor`는 키나 고객 데이터를 읽거나 출력하지 않는다. `demo`와 테스트는 가상 데이터만 사용한다. 현재 코드에는 실서비스 API 쓰기 경로가 없다.

## 2. Codex에 넘기기

압축을 푼 이 폴더를 Codex에서 열고 [CODEX_START.md](CODEX_START.md)의 첫 작업 프롬프트를 입력한다. `AGENTS.md`가 프로젝트 루트에 있으므로 해당 폴더에서 세션을 시작한다. [공식 AGENTS.md 안내](https://learn.chatgpt.com/docs/agent-configuration/agents-md)

VS Code 계열 IDE에서는 `ainspire-course-platform.code-workspace`도 사용할 수 있다.

## 3. 문서 안내

| 파일 | 내용 |
| --- | --- |
| [읽기용 통합 가이드 PDF](docs/AInspire_Implementation_Guide.pdf) | Codex 시작, 실행 계획, 검증 절차와 출처를 묶은 34쪽 자료 |
| [실행 계획](docs/IMPLEMENTATION_PLAN.md) | 결정 사항, P0-P7 작업 순서, 완료 조건 |
| [아임웹 검증 절차](docs/IMWEB_VALIDATION.md) | 소유 사이트 연동, 회원 식별값, 그룹·기간 보존 검증 |
| [구조와 데이터](docs/ARCHITECTURE.md) | 구매 원본, 계정 연결, 수강권, API 어댑터 경계 |
| [결정 기록](docs/DECISIONS.md) | 확정·제안·미정 항목 |
| [인수 테스트](docs/ACCEPTANCE_TESTS.md) | 모의 검증과 실서비스 연결 후 검증의 구분 |
| [출처](docs/SOURCES.md) | 확인한 공식 문서와 확인 날짜 |
| [현재 상태](docs/STATUS.md) | 이번에 완료한 범위, 검증 결과, 다음 작업 |

## 4. 첫 실연동 작업

우선 `config/courses.example.json` 형식에 맞춰 상품·그룹·기간을 정리하고, 아임웹 소유자 계정으로 개발자센터 테스트 연동을 준비한다. 그룹 변경 테스트는 `docs/IMWEB_VALIDATION.md`에 따라 별도 테스트 회원으로 진행한다.

`config/imweb-capability-evidence.example.json`은 **모든 검증이 미실행인 기록 양식**이다. 문서를 읽었거나 모의 테스트가 통과했다는 이유로 `passed`를 바꾸지 않는다. 실제 근거를 확보한 뒤 익명화된 검증 결과를 기록한다.

## 5. 설정과 운영 데이터

`.env.example`에는 필요한 설정 이름만 있다. 선택한 백엔드에서 환경 설정을 읽는 기능을 구현한 뒤 사용한다. 실제 값은 `.env.local` 또는 배포 환경의 비밀 저장소로 관리한다. `local/`, `exports/`, `secrets/`와 실제 `.env` 파일은 버전 관리에서 제외한다.

개발 중 새 홈페이지의 프레임워크·DB·PG·영상 서비스를 선택하면 `docs/DECISIONS.md`에 기록한다. 기존 코드가 있다면 그 환경에 맞춰 이 코어를 적용한다.
