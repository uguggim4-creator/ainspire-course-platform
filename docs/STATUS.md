# 현재 상태

마지막 정리: 2026-11-17 (Claude). 10월 기록 전체는 `docs/archive/STATUS_2026-10.md`.

## 운영 중인 것

- 운영 주소 https://class5.ainspire.co.kr — 마지막 운영 배포 2026-11-17 (Claude, 배포 `ainspire-course-platform-acpfbkbgr`, 커밋 `0227e6a`까지)
- 로그인: 아임웹 회원 휴대폰 번호 → SENS 인증번호 → 세션 360일. 수강 권한은 페이지마다 다시 판단
- 화면: 홈(`/my`), 강의실(`/my/class/...`, Vimeo), 강의 자료(`/my/library`)
  - 1강 기획편: 교재 10장(`/my/library/book/N`), AI 기획(1~4장)·AI 연출(5~10장), 사진·영상·도식 포함
  - 2강 기본 영상 편집, 3강 AI 영상 편집: 교안(`/my/library/b1` 등)
- 데이터: Supabase `gen5_*` 표, 비공개 버킷 `gen5-materials`(교재 이미지·교안 파일)

## 배포 안 된 변경

없음. 2026-12-02 사용자 지시("배포까지 해줘")로 main 전체를 운영에 배포했다(`fpcgaawtn`). 2강 예시 교체(글은 「3번 건조기」, 사진·영상은 아직 옛 빵집 재료)도 함께 나갔다. 사용자가 "아직 아무도 안 봐서 괜찮다"고 했다. 1강 기획편 7~11장 광고 기획은 임시본인 채로 나갔다.

## 알아 둘 것

- `git push`는 사용자가 시킬 때만 한다. 다른 PC의 에이전트는 GitHub에 올라간 내용만 본다.
- 교재 11·12장은 2026-11-13 개편으로 없어졌다. 예전 주소 `/my/library/book/11`, `/12`로 들어오면 없는 페이지가 된다.
- 교재 이미지 생성은 Higgsfield CLI(`seedream_v5_pro`)로 했다. 비용이 드니 사용자 승인 후에만 한다.

## 최근 작업

- 2026-12-11 Claude: 기획 심화편의 "← 강의 자료"가 전체 목록으로 가던 것을 한 단계 앞으로 바꿈(사용자 지시). 장 슬라이드 → "← 기획 심화편"(장 목록), 장 목록 → "← 3주차 영상제작 심화 이론". 저장소 HTML은 그대로 두고 `web/app/my/advanced/[[...path]]/route.ts`가 내보낼 때 바꿈. HTML은 이제 열 때마다 새로 확인함(no-cache). 확인: typecheck, npm test, 로컬에서 10장 링크와 장 → 목록 → 3주차 이동. 남은 것: 운영 배포 안 함. 배포 전에 본 화면은 브라우저에 최대 하루 남을 수 있음. 이어서 기획편·연출편·교안 3종의 장 화면도 같은 방식으로 바꿈(사용자 지시, `partBack` in `web/lib/catalog.ts`): 장 → 그 편의 장 목록. 다섯 편 모두 로컬에서 눌러 확인.

- 2026-12-10 Claude: 2강 1~6장에서 「3번 건조기」 예제를 모두 뺌(사용자 지시). 실습은 수강생이 자기 클립으로 따라 하게 바꿈. 4장의 A/B 비교 절(s1)·비교 표·빵집 사진(d4-*) 삭제, `/basic` 목록의 완성 예시 영상(v4-after, 빵집) 삭제. 확인: 교안 빌드, typecheck, npm test 29개, 로컬 /basic·b1~b6·bc 200. 2026-12-11 운영 배포함(1vin8485x, 사용자 승인), 운영 같은 페이지 200·건조기 글자 없음 확인. 남은 것: 1~3·5·6장 Premiere 화면 캡처와 5장 비교 사진에는 예전 빵집 자료가 그대로 보임. 연출편 교재(book-directing 1~5·6~8장)의 무인 세탁소·「3번 건조기」 예시와 AI 영상 편집의 빵집 예제는 손대지 않음.

- 2026-12-10 Claude: 2강 4장 컷 구성과 타이밍에 "편집 예시" 절 추가(인서트·교차편집·J-cut·L-cut·침묵). 사용자가 고른 「AS IF」 최종본 구간 5개(6~15초)를 잘라 저장소 book/images/basic/v4-asif-*-ab04a3fb.mp4로 올림. 용어표에 L-cut·교차편집 추가. 확인: typecheck, npm test 29개, 로컬 /basic/b4 PC·휴대폰 폭 표시, 영상 5개 열림, J-cut 재생. 남은 것: 소리는 듣지 못함, 「3번 건조기」 예제는 그대로. 운영 배포함(7xdegq8t2, 사용자 승인, /basic은 로그인 없이 열리는 공개 교안) — 운영 /basic/b4·영상 5개 200 확인.

- 2026-12-07 Claude: 강의실 영상 아래에서 질문 줄과 교안·교재·자료 요약 줄을 뺌. 위 줄(주차·편·장), 강의 제목, "…에서 읽기 →" 링크만 남김(사용자 지시). 확인: typecheck, 로컬 데모 계정 강의실 g1·l1. 운영 배포함(pduf6aore, 사용자 지시).

- 2026-12-07 Claude: 홈 "수강 기간"을 한 줄로(열린 편 중 가장 늦은 끝날 "…까지 수강 가능"). 편별 줄·결제일·"결제일부터 360일" 안내를 뺌. 상품 나누기가 확정되면 다시 바꿈(사용자 지시). 확인: typecheck, 로컬 데모 계정 홈.

- 2026-12-07 Claude: 홈 "내 편 현황" → "주차별 현황"(1~10주차, 날짜·강의 수·수강률, 5~10주차는 공개 예정), 강의실 강의 목록도 주차별로 묶음(4주차 안에 기본 영상 편집·AI 영상 편집 소제목, 3주차는 "강의 자료" 링크), 강의 카드 위 줄에 "N주차 · " 붙임. 시크릿강의는 홈 목록에서 빠짐. 확인: typecheck, npm test, 로컬 데모 계정으로 홈·강의실. 운영 배포 전.

- 2026-12-07 Claude: 강의 자료를 주차 카드(1~10주차)로 바꿈(5기 소개 페이지 W01~W10). 1주차 AI 생성 기본, 2주차 기획편, 3주차 기획 심화편+연출편(/my/library/w3), 4주차 기본 영상 편집+AI 영상 편집(/my/library/w4), 5~10주차는 "공개 예정" 카드만. 편 이름에서 "N강"을 뺌, 편 순서도 주차 순서로(강의실 첫 강의가 AI 생성 기본이 됨). 빈 6~9강 편은 지움. 확인: typecheck, npm test, 로컬 데모 계정으로 카드·w3·연출편 뒤로 가기·홈·강의실. 남은 것: 기획 심화편 HTML(버킷)과 교안 본문 안의 "2강·3강" 글자는 그대로, 특강 3회 카드는 안 만듦, 운영 배포 전.

- 2026-12-04 Claude: 강의 자료 카드를 누르면 장 카드 목록이 먼저 나오게 함(2강 기획 심화편처럼). `/my/library/<slug>`(planning·directing·basic·ai·gen)가 장 카드 목록, 장 카드는 그 장 슬라이드로. 1강 카드의 '이어 읽기'는 뺌. 로컬에서 다섯 편 링크 확인, 운영 배포 전.

- 2026-12-03 [claude] 2강 기획 심화편 추가: work-pc에서 받은 완성 HTML 교재 10장(사진·영상 702개, 약 450MB, 원본 사본 기획강의/기획심화_site)을 비공개 버킷 advanced/에 올리고 /my/advanced로 수강생에게만 보냄(편 gen5-advanced, 5기 그룹). 뒤 강의 번호를 한 칸씩 밀어 기본 영상 편집 3강·AI 영상 편집 4강·AI 생성 기본 5강·준비 중 6~9강(편 id는 그대로), 4강 교안 본문의 다른 강 번호와 /basic 이름도 고침. 다시 올릴 때는 web/scripts/upload-advanced.mjs <폴더>. / typecheck·npm test 통과, 로컬에서 목록·슬라이드·사진·영상 확인 / 이 편은 EDIT로 고칠 수 없음, 원본 폰트 15개는 원본에도 없음(404)
- 2026-12-03 [claude] 이메일 로그인 운영 확인: 사용자 계정으로 메일 수신과 로그인 성공
- 2026-12-03 Claude: 이메일 로그인 추가. 로컬만, 배포 안 함.
  - 로그인 화면에 「휴대폰 번호 / 이메일」 탭. 이메일은 아임웹 `memberUid`(=가입 이메일)로 회원을 찾고, Resend로 인증번호 메일을 보냄(`web/lib/mail.ts`, 보내는 주소 no-reply@ainspire.co.kr). 인증번호 규칙(3분·5회·1분 간격·시간당 5회)은 휴대폰과 같은 `lib/otp.ts`를 씀(키 `email:<주소>`).
  - Resend: Vercel Marketplace 연동(무료), `RESEND_API_KEY`·`RESEND_EMAIL_DOMAIN`이 Production·Preview에 있음. ainspire.co.kr DNS(아임웹 관리자 → 도메인 → 네임서버 설정)에 resend._domainkey·send·rsend·_dmarc 4줄 추가, Resend 인증 완료.
  - 확인: typecheck, npm test 29개, mock 모드에서 비회원 이메일 거절·데모 이메일 로그인. 못 한 것: 실제 메일 발송과 실제 아임웹 계정 로그인(로컬에 Resend 키 없음, 배포 뒤 확인).
  - 휴대폰 자동 하이픈(b4a78c8)도 아직 배포 전.

- 2026-12-02 Claude: 기획편 다듬기 운영 배포(i7anzy8mm): 1장 문장·절 순서(소재→점검→기획 의도→AI), 「이 소재로 써도 될까」, 도식이 슬라이드 높이를 채움, 표 왼쪽 칸 자동 너비, '길이별로'를 장마다 제목+가로 카드 4칸, 실습 적는 칸 흰 바탕, 2~11장 AI 절을 관련 절 뒤로. 그 전 배포들: 질문 창은 홈·강의실·자료 목록, 자료 메뉴는 카드만 남김, 슬라이드 첫 깜빡임 수정, 도식 글자 선 수정.

- 2026-12-02 Claude: 교재·교안 「질문」 창(자주 묻는 질문 + AI 답변) 만듦. 로컬만, 배포 안 함.
  - 자주 묻는 질문(`web/content/faq.json`)은 AI 없이 바로 답. 그 밖의 질문은 `/api/chat`이 Claude Sonnet 5.5로 지금 보는 교안 안에서만 답하고, 답이 기댄 절을 링크로 단다(citations). 자료는 화면과 같은 불러오기로 그때그때 읽어서 새 장·교안이 추가돼도 따로 연결할 일 없음(`web/lib/chat/material.ts`).
  - 기존 로그인(getSession)·수강 권한(partStatuses)은 그대로 씀. 키는 서버 환경변수만. 질문 글은 저장 안 함.
  - 상한: 한 사람 하루 `CHAT_DAILY_LIMIT`(기본 20), 한 달 전체 `CHAT_MONTHLY_USD`(기본 150달러). 사용량 표 `gen5_ai_usage`와 함수 `gen5_ai_usage_add`는 `supabase/schema.sql`에 추가하고 2026-12-02 Supabase에 적용함(사용자 승인, 이 부분만 실행. RLS 켜짐, service_role만 권한, 더하기 함수는 되돌리기 시험으로 확인). 운영에서 표를 못 읽으면 AI 답을 막음.
  - 운영에서는 `CHATBOT_ENABLED=1`과 `ANTHROPIC_API_KEY`가 둘 다 있어야 창이 보임. 로컬은 키가 없으면 가짜 답.
  - 확인: typecheck, 로컬에서 FAQ·가짜 AI 답·근거 링크·휴대폰 화면. 실제 Claude 호출은 아직 안 해 봄.
  - 이어서(사용자 지시): 교안 위쪽 「질문」 단추를 빼고, 대시보드(`/my`) 오른쪽 아래 채팅 창(둥근 단추 → 떠오르는 창, 휴대폰은 전체 화면)으로 옮김. 대시보드에서는 열린 강의의 교재·교안 전체를 절마다 앞부분만 묶어(`loadHomeMaterial`) 짧게 답하고 근거 절 링크를 단다. 환경변수는 앞뒤 공백·줄바꿈을 잘라 읽음(PowerShell로 넣은 값 끝 \r 때문에 운영 API가 꺼져 있었음).
  - 운영: Vercel에 ANTHROPIC_API_KEY(사용자가 직접 등록)·CHATBOT_ENABLED=1, 2026-12-02 배포 6sue0h64l(Ready). /api/chat 로그인 없이 401 확인. 로그인한 운영 화면은 확인 못 함(인증번호).
  - 이어서(사용자 결정): 질문 창 다시 디자인(처음 화면·대화 화면·돌아가기, 하루 횟수 표시 뺌). 대화는 서버가 아니라 이 기기 브라우저에 회원별로 보관(`components/materials/chatStore.ts`): 자료에 갔다 오거나 새로고침해도 남음, 마지막 대화 뒤 12시간 지나면 새 대화로 시작하고 앞 대화는 「이전 대화」 하나로 남김, 「새 대화」 단추, 로그인 화면에 오면(로그아웃) 모두 지움. AI에는 지금 질문과 앞의 질문·답 2쌍만 보냄. 로컬 확인, 아직 배포 안 함.
  - 남은 것(사용자): FAQ 문구·문의 창구 주소 확인.
- 2026-12-02 Claude: 1강 기획편 1~11장을 목차안(`docs/reference/plan-book-outline.md`)대로 다 씀. 로컬만, 배포·push 안 함.
  - 1부 이야기 기획 1~6장, 2부 의뢰 기획 7~11장. 장마다 이론 절 + AI 절 + 「길이별로」 표 + 실습. 글은 절마다 짧은 문장 2~4개, 절마다 주석. 이어지는 예제 없음, 이창동 내용 없음. 1장 1·2쪽은 사용자가 확인한 그대로.
  - 도식 14개는 명세(`web/content/book/figure-specs.json`)를 `node scripts/build-book-figures.mjs`로 그려 `figures.json`에 넣음. 도식마다 무엇을 보여 주는지 제목 한 줄을 닮(사용자 지시 "너무 간단화해서 이해가 안 돼").
  - 2부 옛 이미지는 새 절 자리로 옮김(`site-extras.json`). 11장 「workflow」 그림은 새 도식과 겹쳐 뺌.
  - `check-book.mjs`의 "title 바뀜·실습 id 바뀜·사진 연결 바뀜"은 목차를 새로 짜서 생긴 의도한 변경. 확인: typecheck, 로컬 화면에서 1·2·3·4·10·11장 도식 슬라이드.
  - 남은 것: 사용자 검토. 강의실(class) 1강 레슨이 가리키는 장 번호는 아직 옛 번호.
  - 이어서(사용자 지시): 예시를 인물·처지·목표가 보이는 이야기로 모두 바꿈. 김사라 작법서 고유 틀(A·B·C라인, 줄기 강도, 모티브 캐릭터 등)을 업계 일반 원칙(중심 질문, 메인 플롯과 서브플롯, 실제 인물에서 출발하기, 겉모습과 본질)으로 바꾸고 김사라 주석은 모두 뺌. 장별 결과물 이름(site-extras results)을 실습 제목에 맞춤.
- 2026-12-02 Claude: 1강 기획편을 다시 쓰기 시작하고 연출편을 따로운 강의로 나눔. 로컬만, 배포 안 함.
  - 기획편(content/book): 1~6장 「영화·드라마 기획 — 우리 시나리오 작성법」을 새로 씀(찾기·줄기·인물·구조·장면·결말, 예제 「시월의 마지막 기차」, 절마다 주석). 자료는 이창동 조언·김사라 작법서·『시나리오 쓰기의 모든 것』 정리 노트와 사용자의 마스터가이드. 설계는 `docs/reference/plan-book-design.md`.
  - 7~11장 광고 기획은 아직 옛 2·3·4·5·15장을 번호만 바꿔 둔 임시본. 앞뒤 장을 가리키는 문장이 옛 번호 그대로임. 옛 1·6장은 뺌(git 기록에 있음).
  - 연출편(content/book-directing, 파트 gen5-directing, 이름 "연출편", 번호 미정): 옛 7~14장을 1~8장으로. CineGuide와 릴스 내용 보강은 아직.
  - 확인: typecheck, npm test 29, 로컬에서 강의 자료 카드·메뉴, 기획편 2장, 연출편 2장 화면과 주석·사진.

- 2026-12-02 Claude: 4강을 세 편으로 다시 쓰고, 교재·교안 화면을 4기 교안 모양 슬라이드로 바꿈. 로컬만, 배포 안 함.
  - 4강: 1장 금액·모델 비교(빵집 예제와 2~6회 삭제), 2장 구도 Prompt(6장면×4모델, 참조 없음), 3장 캐릭터 시트·장면 재현(남주·여주 시트, 1990년대 영화풍 7장면×4모델). 그림은 `gen5-materials/book/images/basic/g2-*`, `g3-*`.
  - 화면: `Deck.tsx`, `lib/slides.ts`, `> 슬라이드:` 문법. 1강 교재·2·3·4강 교안 모두 적용. 넓은 화면은 16:9 한 장씩(←→), 900px 아래는 카드로 쌓음.
  - 확인: 교안 빌드, typecheck, npm test 29, 로컬에서 g2·g3·b2·교재 8장을 데스크톱과 휴대폰 크기로 봄.
  - 슬라이드 화면은 양쪽 칸 없이 위쪽 줄(← 강의 자료, 목차 메뉴)만 두고, 슬라이드·쪽수·진행률(%)이 항상 한 화면에 들어오게 맞춤(큰 모니터의 --z 확대 반영).
  - 남은 것: 이미지·영상 모델 비교 표의 특징 칸(비어 있음), EDIT 화면이 슬라이드에서 그대로 되는지는 시험 안 함, 운영 빌드 안 해 봄.

- 2026-12-02 Claude: 4강 1장(`gen/1회_도구_요금_Credit.md`)에 「플랫폼별 금액」(s6), 「이미지 모델 비교」(s7), 「영상 모델 비교」(s8) 절 추가. 로컬만, 배포 안 함.
  - 한 일: Higgsfield Plus($59/1,200)·Dreamina Standard($36/3,885) 월간 정가, 1달러 1,326원으로 모델별 1회 금액 표. Higgsfield는 `higgsfield generate cost`, Dreamina는 로그아웃 생성 화면의 정가 표시값. s7·s8은 모델 이름만 넣은 빈 표.
  - 확인: `build-basic-guides.mjs` 검사 통과, 교안 파서로 표가 읽히는 것 확인. 화면에서는 보지 못함(로컬 서버가 실제 로그인 모드).
  - 남은 것: s7·s8 내용은 사용자가 채움. Dreamina 값은 로그인 계정·한국 지역에서 같은지, Seedance 5초 값(4초 표시값으로 환산)은 확인 못 함.

- 2026-11-18 Claude(판정)·Gemini(수정): 1강 15장 3차 검수와 공통 지적 수정. 로컬만, 배포 금지 그대로.
  - 한 일: Gemini 4 argon·Fable 5.2·GPT 6.2 sol이 15장을 각각 다시 검수(높음 15·4·17건). 둘 이상이 같이 짚은 것만 수정. 설계안에 두 예제 고정표(1-7-2)와 지시 문장 규칙(1-3-2) 추가. GPT 확인 검수에서 남은 29줄을 한 번 더 수정.
  - 확인: 구조 검사, `check-book.mjs`, `typecheck`, `npm test` 29개. Claude가 다시 쓴 절과 지시 문장 12개를 읽음.
  - 남은 것: 2차 수정분은 다시 검수하지 않음. 한 모델만 짚은 지적(에그리 부정 테스트, 스투디움·푼크툼 풀이, 1장 5절 강점 누락 등)과 중간 지적 대부분은 미반영. 「3번 건조기」 컷별 초는 Claude가 정한 값이고 2강 실제 편집본과 대조하지 않음. 검수 전문은 `docs/_book3/r3-*`, `vr3-codex.md`(커밋 안 함).

새 항목을 맨 위에 추가한다. 형식: `- 날짜 [에이전트] 한 일 / 확인한 것 / 남은 것`

- 2026-11-18 [claude] 1강 기획편 15장 개편: 설계안(`docs/reference/book15-design.md`), Gemini가 15장 작성, Codex 1차 검수(높음 11·중간 105)와 2차 검수(높음 0·중간 16) 지적 반영, 목차 3부(기획·연출·완성), 기존 사진 40묶음을 새 절로 재배치, 절에 `기획론`/`AI 기획론` 표시(`layer`) / 구조 검사(절 id·제목·layer·media·rows 2열·용어 연결), `check-book.mjs`, `typecheck`, `npm test`, 로컬에서 15장 열림과 8장 사진 14개 로딩 확인 / 운영 배포 금지. 남은 것: 사용자 통독, 2차 검수 뒤 고친 10곳은 재검수 안 함, AI 절의 초 수치(15초·20초·2~3초)는 Claude 판단으로 유지, 새 절 사진 없음(생성은 유료, 승인 필요), 강의실 목록 10개와 장 번호 불일치, 영화·이론가 이름은 재료 대조만 했고 원전 확인은 일부만
- 2026-11-17 [claude] 2강 목록 제목을 "4장 컷 구성과 타이밍"으로 맞춤(`catalog.ts`, `app/basic/page.tsx`), 결정 기록 D-2026-11-17 / 교안 빌드, `typecheck`, `npm test`(29개), 로컬 `/basic/b1`~`b6`·`bc` 200과 새 제목 확인 / 운영 배포 금지 상태(재료·캡처 없음)
- 2026-11-17 [gemini] 2강 교안 6장과 부록을 AI 드라마 「3번 건조기」 예시로 고쳐 씀(못 만든 편집 A 30초와 잘 만든 편집 B 20초 비교, 초보 실수 10개 기준). `{#sN}` 이름과 사진·영상 이름 46개는 그대로 / Claude가 이름 보존, 예전 예시 흔적 없음, 문체를 확인 / 남은 것: 실습 재료 13개 생성(유료, 사용자 승인), 캡처 33장·영상 다시 찍기(그대로 쓰는 것 13개), Premiere에서 확인할 조작(Ripple Delete 때 A1·A2 소리 줄 동작, 잘라 벌린 대사의 Create captions 결과, Sequence 프레임 수에 따른 Duration `00:00:02:24`), 3강·4강 예시 교체 여부

- 2026-11-17 [claude] 운영 배포(`acpfbkbgr`, 3강 교안 수정분과 4강 교안 6장·자료 카드·강의실 4강 칸) / 배포 전 `npm test`(29개)·`typecheck`·`check-book` 통과, Vercel 빌드 성공, class5와 vercel.app 두 주소 연결, `/login` 200·`/edit` 404·`/my`와 `/my/library/gen`·`g1`·`a6` 307 확인 / 로그인 후 4강 화면은 운영에서 확인하지 못함(사용자 확인 필요), 4강 본문의 서비스 화면 사실 확인과 캡처는 남음(`docs/DECISIONS.md` D-2026-11-16), push는 사용자 결정 대기

- 2026-11-16 [claude] 4강 사이트 연결: 교안 폴더 `content/guides/gen`(id g1~g6) 등록, `catalog.ts`에 4강 목록과 편(`gen5-part4`, slug `gen`, 5기 그룹), 자료 카드 추가 / 교안 빌드·`typecheck`·`npm test`(29개) 통과, 로컬에서 g1~g6 200, 왼쪽 목록 6장, `/my/library/gen` → g1, 자료 카드 4장 확인 / 운영 배포·push는 사용자 결정 대기
- 2026-11-16 [gemini] 4강 AI 생성 기본 교안 6장 본문 작성(`web/content/guides/gen/1회~6회`). Gemini·Codex 구성안 → Gemini 작성 → Claude(10건)·Codex(13건) 검수 → Gemini 수정. 실습은 빵집 쇼츠 3컷(01_빵, 02_주인, 03_가게), 생성본 `C:빵집쇼츠gen`, 최종 9개 `sourcegen` / 형식 검사 통과, 요금 주소 3개 200 확인(Claude) / 화면 버튼 이름·한국어 Prompt 반영·다운로드 형식·무료 범위는 실제 서비스에서 확인하지 못함(DECISIONS D-2026-11-16), 캡처 없음
- 2026-11-16 [gemini] 3강 AI 영상 편집 세 에이전트 검수 반영: 순서를 a1→a2→a4(3장 FFmpeg)→a5(4장 FilmCraft MCP)→a6(5장 CapCut)→a3(6장 Premiere MCP 사례 읽기)로 조정하고 검수 문제 1~9(`web/content/guides/ai/*.md` 6개, `catalog.ts`, `LibraryIndex.tsx`) 수정 / 건드린 파일 전체 줄 단위 대조(`{#sN}`·미디어 파일명 4개 보존, 표 칸 수·코드 블록·장 번호 3곳 일치, `STYLE.md` 문체 육안 검증) / 셸 명령 미실행(`build-basic-guides.mjs`, `typecheck`, `npm test`, 커밋은 Claude 진행), 설치 명령·배포 위치 등 사용자 확인 필요 항목 보고, 운영 배포 전

- 2026-11-16 [claude] 운영 배포(`4nl25b0mx`: 2강 교안 수정, 강의실 1강 목록, 강의 자료 화면) / 배포 전 `npm test`(29개)·`check`·`typecheck`·`check-book`·교안 빌드 통과, Vercel 빌드 성공, class5와 vercel.app에서 `/login` 200·`/edit` 404·보호 경로 307, 공개 교안 `/basic`에 새 목차와 6장 Export 확인 / 로그인 후 화면은 사용자 확인 필요. 2강 교안의 Premiere 동작 2건(Q·W의 Sync Lock 영향, Overwrite 직후 Playhead·A1 소리)은 미확인. push는 사용자 결정 대기

- 2026-11-16 [claude] 강의 자료 화면 4가지(세 에이전트 UI 검수 반영): 메뉴의 편 이름을 그 편 첫 장으로 직결(`/my/library/planning` → 교재 1장), 자료 카드의 `···` 삭제·글자 키움·모바일 1열, 모바일 읽기 화면의 가로 장 버튼을 전체 장 펼침 목록으로 교체, 읽기 화면 버튼 높이(26→36px)와 목차·보조 글자 키움, 소제목이 글자 크기 설정을 따르게 / `typecheck`, `npm test`(29개), 로컬 PC·모바일(390px) 캡처로 강의 자료·교재·교안 화면 확인, 모바일 가로 넘침 0 / 화이트 모드 화면은 확인하지 못함, 운영 배포 전

- 2026-11-16 [claude] 강의실 1강 목록을 교재 10장 제목으로 맞춤(id l1~l10, 옛 `sp` 없음). 강의 옆 자료 영역은 그 장의 교재 절 목록과 "교재에서 읽기" 링크. 예전 9강 주제의 예시 자료(영상별 자료)는 화면에서 내림(`lib/lesson-examples.ts`와 `gen5Lesson4`는 파일에 남음) / `typecheck`, `npm test`(29개), 로컬 `/my/class/l1`·`l10`·`b4` 화면, `/my/library/l1` 404 확인 / 운영 배포 전. 1강 영상은 아직 1장의 테스트 영상뿐

- 2026-11-16 [gemini] 세 에이전트 검수 결과를 반영해 2강 순서를 b1→b2→b3→b4(컷 순서와 박자)→b5(Safe Margins·자막 배치)→b6(Premiere AI·Export)로 조정하고 검수 문제 1~11(교안 7개·3강 참조 2곳·목록 문구·부록) 수정 / 건드린 파일 전체 줄 단위 대조(`{#sN}`·미디어 파일명·표 칸 수·장 번호 3곳 일치·`STYLE.md` 문체 육안 검증) / 셸 명령 미실행(`build-basic-guides.mjs`, `typecheck`, `npm test`, 커밋은 Claude 진행), Premiere 실동작 확인 필요 항목 보고, 운영 배포 전

- 2026-11-16 [gemini] 2강 기본 영상 편집 교안(`web/content/guides/basic/*.md`) 본문·점검 목록·부록 장 번호를 새 목차 순서(1장 Cut → 2장 컷 순서와 박자 → 3장 Image·Text → 4장 Safe Margins·자막 배치 → 5장 Keyframe·Color·Audio → 6장 Premiere AI·Export)에 맞춰 정리, 박자 절은 2장에 유지하고 실제 음악 적용 시점을 5장 Audio와 연결 / `basic/*.md` 7개·`ai/*.md` 6개 전문 대조(`{#sN}`·미디어 파일 이름 보존, `STYLE.md` 문체·`checkGuide` 형식 육안 검증) / 셸 명령 미실행(`build-basic-guides.mjs`, `typecheck`, 커밋은 Claude 진행 예정), 운영 배포 전

- 2026-11-16 [claude] 2강 목차 순서·제목 변경(b1 → b4 → b2 → b5 → b3 → b6), Export 구역을 6장 끝으로 이동, 본문과 3강 교안의 장 번호 언급 수정, 공개 목차 4단계와 강의 자료 목록 문구 수정 / `typecheck`, `npm test`(29개), `npm run check`, 교안 빌드 통과, 로컬 `/basic`·`/basic/b4`·`/basic/b3`·`/basic/b6`에서 새 제목과 Export 위치 확인 / 본문 내용 수정은 Gemini 이관(`docs/WORKBOARD.md`), 운영 배포 전

- 2026-11-16 [claude] 4강 "AI 생성 기본" 6장 목차 확정 기록(`docs/DECISIONS.md` D-2026-11-16, 세 에이전트 안을 합친 보기 3) / 문서만 고침 / 4강 교안 본문 작성과 사이트 반영은 사용자 지시 대기

- 2026-11-16 [claude] 5기 전체 11강, 앞 4강 구성 결정 기록(`docs/DECISIONS.md` D-2026-11-16: 1강 기획편, 2강 기본 영상 편집, 3강 AI 영상 편집, 4강 AI 생성 기본 신설) / 문서만 고침, 사이트·교안 변경 없음 / 4강 교안 작성과 사이트 11강 반영은 사용자 지시 대기

- 2026-11-14 [claude] 운영 배포(`2nm2ruzvi`, 11-05 이후 Claude·Gemini 변경 전체) / 배포 전 `npm test`(29개)·`typecheck`·`check-book` 통과, Vercel 빌드 성공, class5와 vercel.app 두 주소 연결, `/login` 200·`/edit` 404·보호 경로 307 확인 / 로그인 후 화면은 사용자 확인 필요, push는 사용자 결정 대기

- 2026-11-13 [gemini] 강의 자료 내부 화이트·다크 모드 전환 세그먼트 보기(`ThemeSwitch`) 추가, 1강 교재를 `AI 기획(01–04)`·`AI 연출(05–10)` 구간으로 구분 표시, 1~10장 장·절·실습 제목을 꾸밈없는 명사형 양식으로 통일 / `typecheck`, `npm test`(29개), `npm run check`, `check-book.mjs` 통과 / 운영 배포 대기

- 2026-11-13 [gemini] 교재·교안 읽기 화면을 에디토리얼 3단 레이아웃(좌측 편·장/회 목록 + 중앙 680px 본문·비교 사진 다단 그리드 + 우측 글자 크기·테마·절 목차)으로 개편하고 1강·2강·3강 자료 목차 규격을 `ReadingLayout`·`reading-toc.ts`로 일관화 / `typecheck`, `npm test`(29개), `npm run check` 통과 / 로컬 화면 확인 및 운영 배포 대기

- 2026-11-13 [gemini] 1강 기획편 단일 흐름 10장 전면 개편(`course.json`, `chapter-01~10.json`, `chapter-11·12.json` 삭제, `site-extras.json` 재작성), 교재 목차 로컬 원고 연동(`web/lib/textbook.ts`) 및 `ExtraFigure` 영상 재생 지원(`web/lib/book.ts`, `web/app/my/library/book/[chapter]/page.tsx`), Higgsfield CLI로 참고 이미지 8장·영상 5편 생성 후 기존 누락분 포함 17개 파일 Supabase `gen5-materials/book/images/` 업로드 / 10장·40절·68개 스토리지 파일 무결성 검증, `typecheck`, `npm test`(29개), `npm run check` 통과 / 운영 배포 전(`npm run build` 확인 대기)

- 2026-11-13 [gemini] 1강 기획편 4~12장 2차 가독성 다듬기(`chapter-04~12.json`) / `check-book.mjs 4..12`, `typecheck`, `npm test`(29개), `npm run check` 통과 / 4~12장 예시 이미지 점검 필요 시 진행, 새 이미지 Supabase 동기화 및 운영 배포 대기

- 2026-11-13 [gemini] 1부(1~3장) 본문 가독성 다듬기(`chapter-01~03.json`) 및 1부 예시 이미지 4장 생성·등록(`ch01-s08-a.webp`, `ch01-s09-t1a.webp`, `ch01-s09-t1b.webp`, `ch02-s08-a.webp`, `site-extras.json`) / `check-book.mjs 1 2 3`, `typecheck`, `npm test`(29개), `npm run check` 통과 / 새 이미지 Supabase 버킷 동기화 및 4~12장 가독성 추가 점검 필요 시 진행

- 2026-11-13 [gemini] 1부(1~3장) 예시 사진·영상 메타데이터 피드백 반영(`media.json`, `site-extras.json`의 `title`·`look`·라벨 정리, 2장 `coverCaption` 수정) / `check-book.mjs 2`, `typecheck`, `npm test`(29개), `npm run check` 통과 / 새 영상·이미지 제작은 사용자 승인 대기

- 2026-11-13 [gemini] 1강 기획편 교재(chapter-01~12.json) 초보자 관점 피드백 반영 및 문체·분량 다듬기 / `check-book.mjs`, `typecheck`, `npm test`(29개), `npm run check` 통과 / 운영 배포 전

- 2026-11-12 [claude] 세 에이전트 공동 작업용 정리: 공통 지침 `AGENTS.md` 재작성, `CLAUDE.md`·`GEMINI.md`가 이를 불러오게 연결, `docs/WORKBOARD.md` 추가, 시작 패키지 문서를 `docs/archive/`, 아임웹 조사 자료를 `docs/reference/`로 이동 / `npm test`, `npm run doctor` 통과 / push는 사용자 결정 대기
- 2026-11-05 [claude] EDIT(더블 클릭 수정·글꼴·크기·행간·자간·여백·색, 사진 피드백), 교재 전체 다듬기, 도식 색 수정 / 교재 12장 열림 확인, 테스트 29개 통과 / 운영 배포 전
