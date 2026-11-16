# 6장 Premiere AI · Export

지금까지 손으로 한 일 중 자막, 목소리 다듬기, 음악 길이 맞추기, 세로 변환을 Premiere의 AI 기능으로 줄이고, 완성한 영상을 파일로 내보내겠습니다.

## 따라 하기 {#s2}

여기에 나오는 일곱 가지 AI 기능은 말소리나 가로 영상처럼 필요한 재료가 있을 때만 골라 씁니다. 5장까지 다듬은 영상을 바로 내보내려면 아래 **따라 하기: Export**로 내려갑니다.

### Transcribe {#s3}

자막부터 시작하겠습니다. 말소리를 글로 받아쓰고, 그 글로 자막을 만듭니다. Timeline에 말소리 클립을 놓고 메뉴 **Window > Text**를 엽니다. Project 패널에서 그 클립을 오른쪽 클릭해서 **Transcribe...**를 누르면 창이 나옵니다.

> 사진: b6-transcribe-c | ① Language ② Speaker labeling ③ Transcribe

① Language를 **Korean**으로 바꾸는 게 중요합니다. 기본값 English로 두면 한국어가 엉뚱한 영어로 나옵니다. 혼자 말한 영상이면 ②는 **No, don't separate speakers**로 두고 ③을 누릅니다. 끝나면 받아쓴 글이 Transcript 탭에 나옵니다.

> 사진: b6-transcript-c | ① Transcript 탭 ② 받아쓴 글 ③ 메뉴(...)

### Captions {#s4}

받아쓴 글을 자막으로 바꾸겠습니다. Transcript 탭의 ③ 메뉴(...)에서 **Create captions...**를 고르고, 열린 창에서 **Create captions**를 누릅니다.

> 사진: b6-captions-c | ① Captions 목록 ② Timeline의 자막 줄 ③ Program Monitor의 자막

① 문장을 두 번 눌러 틀린 글자를 고칩니다. 기본 자막은 작고 아래쪽에 있어서 앱 글자에 가립니다. 자막 줄의 첫 자막을 누르고 Shift를 누른 채 마지막 자막을 눌러 모두 고른 뒤, Properties에서 크기(60~70)와 위치를 5장 기준대로 바꿉니다.

### Enhance Speech {#s5}

자막을 만들었으면 그 목소리도 다듬겠습니다. 핸드폰으로 녹음해 울리거나 잡음이 있을 때 씁니다. 말소리 클립을 고르고 **Essential Sound** 탭(안 보이면 메뉴 **Window > Essential Sound**)에서 ① **Dialogue**를 누른 뒤 ② **Enhance**를 누릅니다.

> 사진: b6-enhance-c | ① Dialogue ② Enhance 버튼

### Remix {#s6}

음악 길이도 맡기겠습니다. 3장에서는 음악 끝을 잘랐지만, Remix는 곡의 끝부분까지 자연스럽게 이어 영상 길이에 맞춥니다. 음악 클립을 고르고 Essential Sound 탭에서 ① **Music**을 누른 뒤 ② **Duration**을 켜고 ③ Method를 **Remix**로 두고, Target Duration에 영상 길이를 적습니다.

> 사진: b6-remix-c | ① Music ② Duration 켜기 ③ Method: Remix

### Auto Reframe {#s7}

가로로 찍은 영상은 Auto Reframe으로 쇼츠에 맞춥니다. Auto Reframe은 주인공을 따라가며 세로로 자릅니다.

> 사진: b6-reframe-result | 가로(16:9) 원본과 Auto Reframe으로 만든 세로(9:16)

Project 패널에서 가로 영상을 오른쪽 클릭해 **New Sequence From Clip**으로 Sequence를 만들고, 메뉴 **Sequence > Auto Reframe Sequence...**를 엽니다. ① **Vertical 9:16**, ② `1080` x `1920`으로 두고 ③ **Create**를 누르면 새 세로 Sequence가 생깁니다. 원본은 그대로 남습니다.

> 사진: b6-reframe-c | ① Vertical 9:16 ② 1080 x 1920 ③ Create

### Scene Edit Detection {#s8}

여러 장면이 한 파일로 이어진 영상을 받았다면 손으로 자르지 않아도 됩니다. Timeline에서 오른쪽 클릭 후 **Scene Edit Detection...**을 고르고 **Analyze**를 누르면 장면이 바뀌는 곳마다 컷이 생깁니다.

> 사진: b6-scene-c | 클립 오른쪽 클릭 메뉴

### Generative Extend {#s9}

컷이 조금 모자랄 때는 클립 끝을 AI로 늘립니다. Tools 패널 맨 아래 **Generative Extend Tool**을 고르고 클립 끝을 오른쪽으로 끌면 영상은 2초까지 늘어납니다. 인터넷과 Adobe 계정이 필요하고 생성 크레딧이 들기도 합니다.

> 사진: b6-genextend-c | Tools 패널의 Generative Extend Tool

## 바깥 AI와 함께 쓰기 {#s10}

Premiere 밖의 AI는 편집 전 준비에 씁니다. ChatGPT나 Claude에 클립 목록을 주면 순서와 화면 글자를 뽑아 줍니다. 결과는 그대로 쓰지 말고 4장 점검 목록으로 한 번 거릅니다.

```요청 예시
빵집 15초 쇼츠. 클립: 반죽, 케이크, 제빵사, 진열대, 가게 전경.
컷 순서와 컷 길이를 표로 짜 줘. 화면 글자는 3개, 각 12자 이내로.
```

## 따라 하기: Export {#s11}

### Export {#s12}

편집과 점검을 마친 Sequence를 영상 파일(mp4)로 내보내겠습니다. Auto Reframe 등으로 다른 Sequence가 열려 있으면 Timeline 위쪽 탭에서 내보낼 Sequence를 먼저 누른 뒤, 화면 맨 위에서 **Export**를 누릅니다.

> 사진: b7-export-c | ① File Name ② Location ③ Preset ④ Output ⑤ Export

① 파일 이름과 ② 저장할 폴더를 정하고 ③ **Preset**을 **Match Source - Adaptive High Bitrate**로 바꿉니다. 기본값 그대로 두면 세로 영상이 가로 `1920x1080`으로 나오니, ④ Output에 `1080x1920`이 보이는지 확인하고 ⑤ **Export**를 누릅니다.

완성된 mp4는 카카오톡 "나와의 채팅"으로 보내 핸드폰에 저장합니다. 핸드폰에서 재생해 글자가 가리지 않는지 확인한 뒤 Instagram에서 **+ > 릴스**로 올립니다.

## 다 됐는지 {#s13}

- [ ] 내보낸 파일이 핸드폰에서 세로로 꽉 찬다
