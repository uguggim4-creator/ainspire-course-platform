# 6회. Premiere AI

자막, 목소리, 음악 길이, 세로 변환을 Premiere AI 기능으로.

## 기능 한눈에 {#s1}

| 기능 | 위치 | 하는 일 |
|---|---|---|
| Transcribe · Captions | Window > Text > Transcript | 말소리를 글로 받아쓰고 자막을 만들어요 |
| Enhance Speech | Essential Sound > Dialogue | 목소리를 깨끗하게 |
| Remix | Essential Sound > Music > Duration | 음악을 원하는 길이로 자연스럽게 줄이거나 늘려요 |
| Auto Reframe | Sequence > Auto Reframe Sequence... | 가로 영상을 세로로, 주인공을 따라가며 잘라요 |
| Scene Edit Detection | 클립 오른쪽 클릭 | 장면이 바뀌는 곳마다 자동으로 잘라요 |
| Generative Extend | Tools 패널 | 클립 끝을 AI로 몇 초 더 만들어요 |

## 따라 하기 {#s2}

### Transcribe {#s3}

> 사진: b6-transcribe | Transcribe 창: ① Language ② Speaker labeling ③ Transcribe

1. 말소리가 있는 클립(내레이션 등)을 Timeline에 놓아요.
2. 메뉴 **Window > Text** → Text 패널의 **Transcript** 탭.
3. Project 패널에서 그 클립을 오른쪽 클릭 > **Transcribe...**(이미 했으면 **Re-Transcribe...**).
4. ① **Language**를 **Korean**으로 ② **Speaker labeling**은 혼자 말하면 **No, don't separate speakers** ③ **Transcribe**.

⚠ Language 기본값은 **English**예요. 그대로 받아쓰면 한국어 음성이 엉뚱한 영어로 나와요.

> 사진: b6-transcript | ① Transcript 탭 ② 받아쓴 글 ③ 메뉴(...)

✅ ② 자리에 말한 내용이 한국어로 나오면 성공. 틀린 글자는 Captions에서 고쳐요.

### Captions {#s4}

> 사진: b6-captions | ① Captions 목록 ② Timeline 맨 위 자막 줄(C1) ③ Program Monitor의 자막

1. Transcript 탭 ③ 메뉴(...) > **Create captions...** → 열린 창에서 **Create captions**.
2. ① Captions 탭에 문장별로 나뉘어 들어가요. 문장을 두 번 눌러 틀린 글자를 고쳐요.
3. ② Timeline 맨 위에 자막 줄이 생기고 ③ Program Monitor에 자막이 나와요.

⚠ 기본 자막은 작고 아래쪽이에요. 쇼츠에서는 앱 글자에 가려요. C1 줄의 첫 자막 클릭 → Shift를 누른 채 마지막 자막 클릭 → Properties에서 크기(60~70)와 위치를 5회 기준대로 바꾸세요.

### Enhance Speech {#s5}

> 사진: b6-enhance | ① Dialogue로 지정된 클립 ② Enhance 버튼

1. 말소리 클립 선택 → **Essential Sound** 탭.
2. ① 클립이 **Dialogue**로 지정돼 있는지 확인(없으면 Dialogue 누르기).
3. **Enhance Speech** 켜고 ② **Enhance**. **Mix Amount**로 얼마나 다듬을지 정해요.

💡 핸드폰으로 녹음해 울리거나 잡음이 있는 목소리에 써요.

### Remix {#s6}

> 사진: b6-remix | ① Music으로 지정 ② Duration 켜기 ③ Method: Remix

1. 음악 클립 선택 → **Essential Sound** 탭 → ① **Music**.
2. ② **Duration** 켜기 → ③ Method **Remix** → **Target Duration**에 영상 길이(Program Monitor 오른쪽 아래 숫자) 입력.

✅ 3회의 Add Edit + Delete와 달리 음악이 중간에서 잘리지 않고, 곡의 끝부분까지 자연스럽게 이어져 영상 길이에 맞춰져요.

### Auto Reframe {#s7}

> 사진: b6-reframe-result | 가로(16:9) 원본과 Auto Reframe으로 만든 세로(9:16)

> 사진: b6-reframe | ① Target Aspect Ratio: Vertical 9:16 ② Target Resolution 1080 x 1920 ③ Create

1. 가로 Sequence가 없으면: Project 패널에서 가로 영상 클립 오른쪽 클릭 > **New Sequence From Clip**. 그 Sequence를 골라요.
2. **Sequence > Auto Reframe Sequence...**.
3. ① **Vertical 9:16** ② `1080` x `1920` ③ **Create**.

✅ 새 세로 Sequence가 생기고, 화면이 사람·케이크를 따라 잘려 있으면 성공. 원본 Sequence는 그대로 남아요.

### Scene Edit Detection {#s8}

> 사진: b6-scene | 클립 오른쪽 클릭 메뉴의 Scene Edit Detection

한 파일 안에 여러 장면이 이어진 영상(예: 여러 컷을 붙여 받은 광고 영상)을 Timeline에 놓고 오른쪽 클릭 > **Scene Edit Detection...** > **Analyze**. 장면이 바뀌는 곳마다 컷이 생겨요.

### Generative Extend {#s9}

> 사진: b6-genextend | Tools 패널의 Generative Extend Tool

1. Tools 패널 맨 아래 **Generative Extend Tool**.
2. 클립 끝을 오른쪽으로 끌면 영상은 최대 2초, 소리는 최대 10초 늘어나요.

⚠ Adobe의 생성형 AI를 써서 인터넷 연결과 Adobe 계정이 필요하고, 생성 크레딧이 들 수 있어요. 컷이 0.5초만 모자랄 때 써요.

## 바깥 AI와 함께 쓰기 {#s10}

| 할 일 | 도구 | 요청 예시 |
|---|---|---|
| 구성 짜기 | ChatGPT · Claude | `빵집 15초 쇼츠. 클립: 반죽, 케이크, 제빵사, 진열대, 가게 전경. Hook-설명-정보 순서로 컷 순서와 컷 길이를 표로` |
| 화면 글자 | ChatGPT · Claude | `위 영상의 화면 글자 3개. 각 12자 이내, 첫 화면은 궁금하게` |
| 내레이션 | 음성 합성(TTS) | 대본을 넣어 음성 파일을 만들고 Import → Transcribe로 자막 |
| 영상·사진 | 영상 생성 AI | 생성한 파일을 작업 폴더에 넣고 Ctrl + I |

💡 AI가 만든 표는 그대로 쓰지 말고 4회 점검표로 한 번 걸러요.

## 연습 {#s11}
내레이션 한 문장을 녹음(또는 TTS)해서 Timeline에 넣고 Transcribe → Captions → 5회 기준으로 자막 크기·위치 수정 → Export.
