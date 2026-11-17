# 6장 Premiere AI · Export

본편에 올려 둔 관제실 통화 음성으로 대사 자막을 자동 생성해 다듬고, 목소리 보정·음악 길이 맞추기·세로 변환 등 Premiere의 AI 기능을 익힌 뒤 완성한 드라마를 파일(mp4)로 내보내겠습니다.

## 따라 하기 {#s2}

`Transcribe`와 `Captions`는 지금 만들고 있는 「3번 건조기」의 대사 자막을 완성하는 단계이니 그대로 따라 합니다. 그 아래 다섯 가지 AI 기능은 녹음 잡음이나 가로 영상처럼 필요한 재료가 있을 때만 골라 쓰고, 본편 자막을 마쳤으면 바로 **따라 하기: Export**로 내려가도 됩니다.

### Transcribe {#s3}

본편 대사 자막부터 만들겠습니다. 말소리를 글로 받아쓰고, 그 글로 시간대에 맞는 자막을 만듭니다. Timeline의 A1 줄에 `voice_관제실` 클립이 놓인 상태에서 메뉴 **Window > Text**를 엽니다. Project 패널에서 `voice_관제실`을 오른쪽 클릭해서 **Transcribe...**를 누르면 창이 나옵니다.

> 사진: b6-transcribe-c | ① Language ② Speaker labeling ③ Transcribe

① Language를 **Korean**으로 바꾸는 게 중요합니다. 기본값 English로 두면 한국어 대사가 엉뚱한 영어로 나옵니다. 통화 상대 한 사람의 목소리이니 ②는 **No, don't separate speakers**로 두고 ③을 누릅니다. 끝나면 받아쓴 대사가 Transcript 탭에 나옵니다.

> 사진: b6-transcript-c | ① Transcript 탭 ② 받아쓴 관제실 대사 ③ 메뉴(...)

### Captions {#s4}

받아쓴 대사를 화면 자막으로 바꾸겠습니다. Transcript 탭의 ③ 메뉴(...)에서 **Create captions...**를 고르고, 열린 창에서 **Create captions**를 누르면 Timeline 맨 위에 자막 줄이 생깁니다.

> 사진: b6-captions-c | ① Captions 목록 ② Timeline의 자막 줄 ③ Program Monitor의 대사 자막

① 문장을 두 번 눌러 틀린 글자(`CCTV`, `3번 기기` 등)를 고치고, 한 줄이 12자를 넘으면 **Enter**로 두 줄로 나눕니다. 기본 자막은 작고 맨 아래에 있어서 앱 글자에 가립니다. 자막 줄의 첫 자막을 누르고 **Shift**를 누른 채 마지막 자막을 눌러 모두 고른 뒤, **Properties**에서 글꼴, 크기(`60`~`70`), 검은 **Stroke**(두께 `8`), 위치(5장 기준 안쪽 Safe Margins 아래 선 위)를 한 번에 바꿉니다.

4장에서 만든 `0.8초` 침묵 구간과 대사가 끝난 뒤의 `08_굳은리액션` 표정 구간에는 글자가 남지 않도록, 자막 줄에서 클립 끝을 **V**로 끌어 줄여 줍니다. 마지막 자막에서 핵심 단어(`"혼자"`)만 강조색으로 바꾸면 대사 자막이 완성됩니다.

### Enhance Speech {#s5}

핸드폰으로 직접 녹음해 울리거나 잡음이 섞인 대사 파일이 있을 때는 목소리를 다듬습니다. 말소리 클립을 고르고 **Essential Sound** 탭(안 보이면 메뉴 **Window > Essential Sound**)에서 ① **Dialogue**를 누른 뒤 ② **Enhance**를 누릅니다.

> 사진: b6-enhance-c | ① Dialogue ② Enhance 버튼

### Remix {#s6}

음악을 중간에 끊지 않고 처음부터 끝까지 까는 영상에서는 음악 길이를 AI에게 맡길 수 있습니다. 음악 클립을 고르고 Essential Sound 탭에서 ① **Music**을 누른 뒤 ② **Duration**을 켜고 ③ Method를 **Remix**로 두고, Target Duration에 영상 길이를 적습니다.

> 사진: b6-remix-c | ① Music ② Duration 켜기 ③ Method: Remix

이번 「3번 건조기」처럼 반전 직전에 음악을 잘라 침묵 구간을 만든 작품에 Remix를 쓰면 비워 둔 침묵이 다시 음악으로 채워집니다. 시험 삼아 눌러 봤다면 **Ctrl + Z**로 되돌려 침묵 구간을 유지합니다.

### Auto Reframe {#s7}

가로(`16:9`)로 생성하거나 찍은 드라마 장면은 Auto Reframe으로 세로 화면에 맞춥니다. Auto Reframe은 인물을 따라가며 세로로 자릅니다.

> 사진: b6-reframe-result | 가로(16:9) 세탁소 장면과 Auto Reframe으로 만든 세로(9:16)

Project 패널에서 가로 영상을 오른쪽 클릭해 **New Sequence From Clip**으로 Sequence를 만들고, 메뉴 **Sequence > Auto Reframe Sequence...**를 엽니다. ① **Vertical 9:16**, ② `1080` x `1920`으로 두고 ③ **Create**를 누르면 새 세로 Sequence가 생깁니다. 원본은 그대로 남습니다.

> 사진: b6-reframe-c | ① Vertical 9:16 ② 1080 x 1920 ③ Create

### Scene Edit Detection {#s8}

여러 컷이 한 파일로 이어진 영상을 받았다면 손으로 일일이 자르지 않아도 됩니다. Timeline에서 클립을 오른쪽 클릭한 뒤 **Scene Edit Detection...**을 고르고 **Analyze**를 누르면 장면이 바뀌는 곳마다 컷이 생깁니다.

> 사진: b6-scene-c | 클립 오른쪽 클릭 메뉴

### Generative Extend {#s9}

반응 컷 길이가 조금 모자랄 때는 클립 끝을 AI로 늘립니다. Tools 패널 맨 아래 **Generative Extend Tool**을 고르고 클립 끝을 오른쪽으로 끌면 영상은 2초까지 늘어납니다. 인터넷과 Adobe 계정이 필요하고 생성 크레딧이 들기도 합니다.

> 사진: b6-genextend-c | Tools 패널의 Generative Extend Tool

## 바깥 AI와 함께 쓰기 {#s10}

Premiere 밖의 AI는 편집 전 구성안을 짤 때 씁니다. ChatGPT나 Claude에 생성한 클립 목록을 주면 뺄 클립과 순서, 침묵 자리를 표로 짜 줍니다. 결과는 그대로 쓰지 말고 4장 점검 목록으로 한 번 거릅니다.

```요청 예시
20초 세로 미스터리 드라마. 클립: 입장 풀샷, 기다림 후보 2개, 휴대폰 스피커, 듣는 얼굴, 도는 3번 건조기, 뽑힌 전원 플러그, 굳은 반응 얼굴, 창밖 외관 사진.
중복·설명 클립은 빼고, 기다림과 반전이 살도록 컷 순서·길이·침묵 위치를 표로 짜 줘.
```

## 따라 하기: Export {#s11}

### Export {#s12}

편집과 자막을 마친 본편 Sequence를 영상 파일(mp4)로 내보내겠습니다. Auto Reframe 등으로 다른 Sequence가 열려 있으면 Timeline 위쪽 탭에서 본편 Sequence를 먼저 누른 뒤, 화면 맨 위에서 **Export**를 누릅니다.

> 사진: b7-export-c | ① File Name ② Location ③ Preset ④ Output ⑤ Export

① 파일 이름(`3번건조기_완성`)과 ② 저장할 폴더(`C:\단편드라마`)를 정하고 ③ **Preset**을 **Match Source - Adaptive High Bitrate**로 바꿉니다. 기본값 그대로 두면 세로 영상이 가로 `1920x1080`으로 나오니, ④ Output에 `1080x1920`이 보이는지 확인하고 ⑤ **Export**를 누릅니다.

완성된 mp4는 카카오톡 "나와의 채팅"으로 보내 핸드폰에 저장합니다. 핸드폰에서 소리를 켜고 재생해 대사 자막이 앱 버튼이나 얼굴을 가리지 않는지, 반전 직전 침묵이 또렷하게 들리는지 확인한 뒤 쇼츠나 릴스에 올립니다.

## 다 됐는지 {#s13}

- [ ] 관제실 대사 자막이 두 줄·검은 Stroke로 들어가고 침묵·반응 구간을 가리지 않는다
- [ ] 내보낸 mp4 파일이 핸드폰에서 세로(`1080x1920`)로 꽉 차고 20초 안팎으로 재생된다
