# 디자인 시안 (배포 제외)

`web/public/`에 있으면 사이트와 함께 공개되기 때문에 2026-10-28에 이 폴더로 옮겼다. Next.js 앱은 이 폴더를 사용하지 않는다.

| 폴더 | 내용 |
| --- | --- |
| `design-variations-20261028/` | 사용자가 고른 A안 Focus Theater 기준 시안(A~E, 공통 `mockups.css`/`mockups.js`) |
| `mockups/` | 같은 요청으로 따로 만든 시안 5종(A~E, 각각 단독 HTML)과 다른 세션이 남긴 `*-preview.html`, `variations.html` |
| `skeleton-20261029/` | 5기 편별 강의실 뼈대 시안(편 묶음 목차, 잠긴 편, 편 경계를 넘는 다음 강의, 상태 ①②③ 전환) + 강 안 자료(A)·자료실(B)·자료만 있는 강. `#library`로 자료실. **2안** `b-app-frame.html`: 둥근 앱 틀 + 왼쪽 세로 메뉴 + 둥근 카드(같은 기능). **대시보드** `b-dashboard.html`: 2안 틀의 홈(환영·이어서 보기·내 편 현황·공지·바로가기·수강 기간) |
| `textbook-20261029/` | 교재 "우리 식" 시안(실제 1장 원고, 2안 틀·A안 색). A 한 장 스크롤 / B 한 절씩 넘기기. 원고·이미지(`data/`)는 유료 내용이라 git 제외 — 없으면 화면이 비어 보인다 |
| `fonts/` | 시안용 Paperlogy 글꼴 사본 |

## 보는 방법

이 `design/` 폴더를 루트로 정적 서버를 띄운다. 그래야 `/fonts/…`와 `../fonts/…` 글꼴 경로가 모두 맞는다.

```bash
python -m http.server 8125 --directory design
```

- http://127.0.0.1:8125/design-variations-20261028/
- http://127.0.0.1:8125/mockups/

`docs/design-qa/`의 스크립트도 같은 주소(8125)를 쓴다. 8125가 이미 쓰이고 있으면 다른 포트(예: 8139)로 띄운다. 예전 위치(`web/public`)를 띄워 둔 서버가 남아 있으면 404가 난다.
