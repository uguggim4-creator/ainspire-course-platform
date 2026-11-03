# 6회. CapCut

컷·자막은 AI가 CapCut draft에 넣고, 마무리는 CapCut에서.

## 구조 {#s1}

| 부분 | 내용 |
|---|---|
| draft | CapCut 프로젝트 폴더. `draft_content.json`에 트랙·클립·자막이 들어 있어요 |
| draft 위치 | `%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft` |
| capcut-cli | draft를 읽고 고치는 명령 도구 (비공식, 무료) · [npm](https://www.npmjs.com/package/capcut-cli) |

## 준비 {#s2}

CapCut PC 앱: [CapCut 받기](https://www.capcut.com/download)

```지시문
npm으로 capcut-cli를 전역 설치하고 capcut --help가 나오는지 확인해 줘.
```

```지시문
CapCut 프로젝트 폴더에 있는 draft 하나를 골라 capcut version으로 지원 범위를 확인해 줘.
```

✅ `"support"`에 지원 범위(6.x — 9.x)와 내 CapCut 버전이 나오면 준비 끝. 이 강의는 CapCut 8.8에서 확인했어요.

⚠ CapCut이 그 프로젝트를 열고 있으면 고친 내용이 덮어써져요. AI에게 맡길 때는 CapCut을 닫거나 다른 프로젝트를 열어 두세요.

## 따라 하기 {#s3}

### 새 draft {#s4}

```지시문
capcut으로 "빵집_쇼츠" draft를 CapCut 프로젝트 폴더에 새로 만들고
source의 01_반죽, 03_단팥빵, 04_케이크를 3초씩 이어 붙여 줘.
```

```AI가 실행한 명령
capcut init 빵집_쇼츠 --drafts "%LOCALAPPDATA%\CapCut\User Data\Projects\com.lveditor.draft"
capcut add-video 빵집_쇼츠 source/01_반죽.mp4 0 3
capcut add-video 빵집_쇼츠 source/03_단팥빵.mp4 3 3
capcut add-video 빵집_쇼츠 source/04_케이크.mp4 6 3
```

### 자막 {#s5}

```지시문
컷마다 자막을 넣어 줘. 화면 아래쪽.
0~3초 "새벽 4시, 반죽부터" / 3~6초 "오늘의 단팥빵" / 6~9초 "주문 케이크 받아요"
```

```AI가 실행한 명령
capcut add-text 빵집_쇼츠 0 3 "새벽 4시, 반죽부터" --y -0.6
capcut add-text 빵집_쇼츠 3 3 "오늘의 단팥빵" --y -0.6
capcut add-text 빵집_쇼츠 6 3 "주문 케이크 받아요" --y -0.6
```

### 확인 {#s6}

```AI가 보여 준 결과 (capcut timeline -H)
video/video    |████████████████████████████████████████|
text/text      |████████████████████████████████████████|
Duration: 9.00s · Tracks: 2 · Segments: 6
```

1. CapCut을 열면(이미 열려 있으면 다시 시작) 프로젝트 목록에 **빵집_쇼츠**가 있어요.
2. 열어서 컷·자막 위치를 보고, 글꼴·효과·전환은 CapCut에서 골라요.

💡 CapCut 없이 대략 보고 싶으면 "capcut render로 미리보기 mp4 만들어 줘". 효과는 빠진 저화질 확인용이에요.

## 명령 {#s7}

| 원하는 것 | 명령 |
|---|---|
| 프로젝트 목록 | `capcut projects` |
| 개요 | `capcut info <draft> -H` |
| 자막 전체 보기 | `capcut texts <draft>` |
| 자막 문구 바꾸기 | `capcut set-text <draft> <id> "새 문구"` |
| 시간 밀기 | `capcut shift <draft> <id> +0.5s` |
| 속도 | `capcut speed <draft> <id> 1.5` |
| 소리 크기 | `capcut volume <draft> <id> 0.6` |
| 음악 넣기 | `capcut add-audio <draft> music.mp3 0 9 --volume 0.8` |
| 자막 SRT로 | `capcut export-srt <draft>` |
| 점검 | `capcut lint <draft>` — 겹침, 너무 긴 자막, 없는 파일 |
| 되돌리기 | `capcut restore <draft>` |

⚠ `--drafts`를 빼면 CapCut이 모르는 폴더(`Movies/CapCut…`)에 만들어져 목록에 안 보여요. 지시문에 "CapCut 프로젝트 폴더에"를 꼭 적으세요.

💡 명령을 외울 필요는 없어요. "자막 중 20자 넘는 걸 찾아서 둘로 나눠 줘"처럼 원하는 결과를 적으면 AI가 위 명령을 골라 써요.

## 많이 쓰는 지시 {#s8}

```지시문
1) capcut texts로 자막 전체를 표로 보여 줘.
2) 맞춤법 틀린 것만 고쳐 줘. 바꾸기 전/후를 표로.
3) capcut lint로 자막 겹침이 없는지 확인해 줘.
```

```지시문
내레이션 SRT(source/narration.srt)를 읽어서 시간에 맞게 자막으로 넣어 줘.
한 줄은 16자 이하로.
```

## 체크 {#s9}

- [ ] capcut --help가 나온다
- [ ] AI가 만든 draft가 CapCut 프로젝트 목록에 보인다
- [ ] 자막 문구·시간을 지시문으로 고쳤다
- [ ] 고칠 때 CapCut에서 그 프로젝트를 닫아 두었다
