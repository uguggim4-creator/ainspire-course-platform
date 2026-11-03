# 3회. Keyframe · Color · Audio · Export

Scale Keyframe → Temperature → 음악 길이 맞추기 → 세로 영상 Export.

## 따라 하기: Keyframe {#s1}

### Scale Keyframe {#s2}

> 영상: v3-zoom | 결과: 왼쪽은 그대로, 오른쪽은 Scale을 100에서 115로 4초 동안 키운 클립

Keyframe은 "이 시간에 이 값"이라는 표시예요. 처음 100, 끝 115 두 개를 찍으면 그 사이를 Premiere가 채워요.

> 사진: b5-keyframes | ① Scale의 Toggle animation(시계) ② 첫 Keyframe 100 ③ 끝 Keyframe 115

1. Playhead를 그 클립의 첫 프레임에(↑ ↓).
2. 클립을 고르고 **Effect Controls > Motion > Scale** 왼쪽 시계 아이콘(Toggle animation)을 한 번. 첫 Keyframe(②)이 생겨요.
3. **↓ 다음 ←** 한 번: 그 클립의 마지막 프레임. 클립을 다시 고르고 Scale 숫자를 눌러 `115` → Enter. 끝 Keyframe(③)이 생겨요.

⚠ 시계를 한 번 더 누르면 Keyframe이 모두 지워져요. 그러면 Ctrl + Z.

### Paste Attributes {#s3}

> 사진: b5-paste-attributes | ① Scale Attribute Times ② Motion ③ OK

같은 움직임을 다른 클립에 옮길 때:
1. Keyframe을 넣은 클립 선택 → **Ctrl + C**.
2. 옮길 클립 오른쪽 클릭 > **Paste Attributes...** ① Scale Attribute Times가 체크돼 있는지 확인 ② **Motion** 체크 ③ **OK**.

💡 Scale Attribute Times가 켜져 있으면 길이가 다른 클립에도 처음~끝에 맞춰 늘어나요.

## 따라 하기: Color {#s4}

### Temperature {#s5}

> 사진: b5-lumetri | ① Lumetri Color 탭 ② Basic Correction 펼치기 ③ Color > Temperature

AI로 만든 클립은 색 온도가 조금씩 달라요. 튀는 클립 하나를 옆 클립에 맞춰요.
1. 클립 선택 → ① **Lumetri Color** 탭(안 보이면 **Window > Lumetri Color**).
2. ② **Basic Correction** 앞 꺾쇠를 눌러 펼치기(처음엔 접혀 있음).
3. ③ **Temperature** 숫자를 눌러 입력.

| 클립이 | Temperature | 결과 |
|---|---|---|
| 노랗다 | `-10` ~ `-20` | 푸른 쪽으로 |
| 파랗다 | `5` ~ `10` | 노란 쪽으로 |

## 따라 하기: Audio {#s6}

음악은 영상·사진·Text 편집이 끝난 뒤 마지막에 넣어요. 음악을 깐 뒤 Insert(,)로 사진을 끼우면 음악도 그 자리에서 잘려요.

### Overwrite {#s7}

> 사진: b6-music | A1에 깔린 음악(초록). 영상보다 길어서 오른쪽으로 남아요

1. Playhead를 맨 앞(`00:00:00:00`)으로.
2. Ctrl + I로 음악을 가져와 Project 패널에서 음악 행의 이름이 아닌 칸을 한 번.
3. **.**(마침표, Overwrite).

### Add Edit {#s8}

> 사진: b6-music-cut | 영상 끝에서 자르고 남은 꼬리를 지운 결과

1. ↓를 눌러 Program Monitor가 처음 검게 되는 자리(마지막 영상이 끝나는 자리)에 Playhead를 둬요.
2. **Ctrl + K**(메뉴 **Sequence > Add Edit**). 음악에 세로 금이 생겨요.
3. 오른쪽에 남은 음악 꼬리를 골라 **Delete**.

⚠ 금이 안 생긴 채로 음악을 고르면 음악 전체가 지워져요. 그러면 Ctrl + Z.

### Level · Audio Transition {#s9}

> 사진: b6-level | Effect Controls > Volume > Level

1. 음악 클립 선택 → **Effect Controls > Volume > Level**에 `-8` 입력.

💡 값을 바꾸면 옆에 Keyframe(마름모)이 하나 생겨요. 하나면 클립 전체에 같은 값이 들어가요.

끝을 서서히 줄이기:
1. Playhead가 음악 끝에 있는 상태에서 Timeline 빈 곳을 한 번.
2. **Ctrl + Shift + D**(메뉴 **Sequence > Apply Audio Transition**).

✅ 음악 끝에 작은 네모(Constant Power)가 붙고, 재생하면 소리가 서서히 줄면 성공.

## 따라 하기: Export {#s10}

### Export {#s11}

> 사진: b7-export | ① File Name ② Location ③ Preset ④ Output ⑤ Export

1. 화면 맨 위 **Import · Edit · Export** 중 **Export**.
2. ① **File Name** ② **Location**(파란 글씨를 눌러 폴더 선택).
3. ③ **Preset**을 **Match Source - Adaptive High Bitrate**로. **Format**은 **H.264**.
4. ④ **Output**에 `1080x1920`이 보이는지 확인 → ⑤ **Export**.

⚠ Preset 기본값 **High Quality 1080p HD**는 세로 Sequence를 `1920x1080` 가로로 내보내요. Output 숫자를 꼭 확인하세요.

핸드폰으로 옮기기:
1. 완성 파일(mp4)을 카카오톡 "나와의 채팅"에 보내고, 핸드폰에서 열어 저장(⬇).
2. Instagram > **+** > **릴스** > 영상 선택 > 다음 > 글 입력 > **공유**(바로 올림) 또는 **초안 저장**.

## 다 됐는지 {#s12}

- [ ] Scale이 서서히 커지는 클립이 있다
- [ ] 색이 튀는 클립이 없다
- [ ] 음악이 영상 끝에서 서서히 줄며 끝난다
- [ ] 내보낸 파일이 1080x1920, 핸드폰에서 세로로 꽉 찬다

## 연습 {#s13}
다른 클립 하나에 Paste Attributes로 같은 Scale 움직임을 넣고, Export해서 핸드폰으로 확인.
