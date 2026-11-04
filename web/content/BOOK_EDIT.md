# 교재 원고 다시 쓰기 지침

대상: `web/content/book/chapter-NN.json` 한 파일. 문체 기준은 `web/content/STYLE.md`. 본보기는 다시 쓴 `chapter-01.json`.

## 지금 원고의 문제
- 출처를 계속 말한다: "2기 교안은", "3기 강사는", "원교안", "강의는 ~라고 설명합니다", "시연". 저자의 말로 내용을 바로 설명한다.
- 방어 문장이 많다: "단정하지 않습니다", "구분합니다", "우열로 나누지 않습니다".
- 작품·이론가 이름을 나열한다. 설명에 꼭 필요한 예만 남기고 쉬운 말로 푼다. 이론 용어는 그 절의 핵심일 때만.
- lead, paragraphs, key, example, rows, details가 같은 말을 되풀이하고, 절과 절이 끊겨 있다.

## 고치는 법
- 화면 순서: title → lead → paragraphs → key → example → 사진 → rows → details(접힘). 이 순서로 한 번에 읽으면 한 사람이 이어서 설명하는 글이 되어야 한다. 절 첫 문장은 앞 절에서 나온 생각을 이어받는다.
- ~합니다 체, 짧은 문장. paragraphs는 절마다 1~2개, 문단은 3문장 안팎.
- key: 결론 한 문장. 앞 문장의 복사면 필드를 지운다.
- example: 눈에 그려지는 장면 하나. 없어도 되면 지운다. 사진이 위/아래에 있다고 쓰지 않는다.
- rows: 나란히 비교할 때만, 칸은 짧게. 아니면 rows와 rowsRole을 지운다.
- details: 초보자가 실제로 궁금해할 질문 하나에 2~3문장으로 답할 때만 남긴다. 작품 나열은 삭제.
- title: 짧고 꾸밈 없게. 목차에 그대로 나온다.
- 절을 지워도 되지만, media가 달린 절과 `content/book/site-extras.json`의 add에서 이 장의 section으로 쓰는 절은 지우지 않는다. 순서는 흐름에 맞으면 바꿔도 된다.
- intro(1~2문장), outcome, exercise.intro, fields의 help·example, checklist의 text, glossary의 definition·example·caution, bridge도 같은 기준으로. "강사", "교안", "교재 보강" 같은 말을 없앤다. 본문에 안 쓰는 용어는 항목과 section.terms 연결을 함께 지운다. 뜻은 한두 문장.
- intro와 bridge는 앞뒤 장과 이어지게 쓴다(장 제목은 `content/book/course.json`, 다른 장 파일 참고). "~할 수 있습니다"가 문장마다 반복되지 않게 섞는다.
- 목표 분량: 본문 글자 수가 지금의 55~65%.

## 사실
- 원고에 없는 사실, 작품 정보, 숫자를 지어내지 않고 뜻을 바꾸지 않는다. 미확인 직접 인용 금지.
- "관객은 반드시 ~ 느낀다" 식 공식 금지. 색·렌즈·기법이 특정 감정을 보장한다고 쓰지 않는다.
- 새 비유를 만들지 않는다. 기존 비유는 빼는 쪽으로. 제빵사 예제를 이어 쓰되 표정이나 소품으로 인물의 사연을 단정하지 않는다.
- 12장: 시세·성과·플랫폼 정책 숫자와 법률 조언 금지. 켈빈은 광원 색온도와 WB를 구분. 롱렌즈 압축은 카메라 위치와 연결해 설명.

## 바꾸면 안 되는 것
id, number, title(장 제목), partId, cover, coverCaption, visual, media(같은 사진은 같은 절이나 그 내용이 옮겨 간 절에), legacyAnchor, legacyName, sourceRefs, sources, sourceNote, example.source, exercise의 storage·필드 id·확인 항목 id와 개수와 순서, JSON 구조와 들여쓰기 형식.

## 끝낼 때
`web` 폴더에서 `node scripts/check-book.mjs N` (N은 장 번호)이 오류 없이 끝나게 하고, 처음부터 끝까지 다시 읽어 끊기는 곳을 고친다.
