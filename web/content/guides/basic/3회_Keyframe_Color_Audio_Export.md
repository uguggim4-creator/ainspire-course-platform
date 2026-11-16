# 3장 Keyframe · Color · Audio

2장까지 영상과 글자를 놓았으니 화면에 움직임을 넣고, 튀는 색을 맞추고, 음악을 깔겠습니다.

## 따라 하기: Keyframe {#s1}

### Scale Keyframe {#s2}

가만히 있는 장면도 천천히 커지면 덜 지루합니다.

> 영상: v3-zoom | 왼쪽은 그대로, 오른쪽은 Scale을 100에서 115로 4초 동안 키운 클립

Keyframe은 "이 시간에 이 값"이라는 표시입니다. 처음에 100, 끝에 115를 찍으면 그 사이를 Premiere가 채웁니다.

> 사진: b5-keyframes-c | ① Toggle animation(시계) ② 첫 Keyframe ③ 끝 Keyframe

1. Playhead를 클립의 첫 프레임에 두고, 클립을 고른 뒤 **Effect Controls > Motion > Scale** 왼쪽 시계 아이콘을 누릅니다. 첫 Keyframe이 생깁니다.
2. **↓**를 누르고 **←**를 누르면 그 클립의 마지막 프레임입니다. 클립을 다시 고르고 Scale 숫자를 눌러 `115`를 적습니다. Fill frame을 쓴 사진처럼 처음 숫자가 100보다 크면 그 숫자에 `15`를 더한 값을 적습니다. 끝 Keyframe이 생깁니다.

시계를 한 번 더 누르면 Keyframe이 모두 지워집니다. 그러면 Ctrl + Z로 되돌립니다.

### Paste Attributes {#s3}

같은 움직임을 다른 클립에도 넣으려면 복사합니다. Keyframe을 넣은 클립을 고르고 **Ctrl + C**, 옮길 클립을 오른쪽 클릭해서 **Paste Attributes...**를 엽니다. ① Scale Attribute Times와 ② **Motion**을 체크하고 ③ **OK**를 누르면 길이가 다른 클립에도 처음부터 끝까지 맞춰 들어갑니다.

> 사진: b5-paste-attributes-c | ① Scale Attribute Times ② Motion ③ OK

## 따라 하기: Color {#s4}

### Temperature {#s5}

AI로 만든 클립은 색 온도가 조금씩 달라서, 이어 보면 한 클립만 노랗거나 파래 보입니다. 튀는 클립을 고르고 ① **Lumetri Color** 탭에서 ② **Basic Correction**을 펼친 뒤 ③ **Temperature** 숫자를 바꿉니다.

> 사진: b5-lumetri-c | ① Lumetri Color 탭 ② Basic Correction ③ Temperature

노란 클립은 `-10`에서 `-20` 사이로, 파란 클립은 `5`에서 `10` 사이로 넣으면 옆 클립에 가까워집니다. 탭이 안 보이면 **Window > Lumetri Color**를 누릅니다.

## 따라 하기: Audio {#s6}

음악은 편집이 다 끝난 뒤 마지막에 넣습니다. 음악을 깔고 나서 쉼표(Insert)로 사진을 끼우면 음악도 그 자리에서 잘립니다.

### Overwrite {#s7}

Playhead를 맨 앞에 두고 **Ctrl + I**로 음악을 가져옵니다. Project 패널에서 음악 행의 이름이 아닌 칸을 누른 뒤 **.**(마침표)를 누르면 A1에 음악이 깔립니다. 쉼표와 달리 마침표는 뒤 클립을 밀지 않습니다.

> 사진: b6-music-c | A1에 깔린 음악(초록). 영상보다 길어서 오른쪽으로 남습니다

### Add Edit {#s8}

음악이 영상보다 길면 끝을 자릅니다. **↓**를 눌러 마지막 영상이 끝나는 자리, 즉 Program Monitor가 처음 검게 되는 자리에 Playhead를 두고 **Ctrl + K**를 누르면 음악에 세로 금이 생깁니다. 금 오른쪽에 남은 음악을 골라 **Delete**합니다.

> 사진: b6-music-cut-c | 영상 끝에서 자르고 남은 꼬리를 지운 결과

### Level · Audio Transition {#s9}

음악은 말소리를 가리지 않게 줄입니다. 음악 클립을 고르고 **Effect Controls > Volume > Level**에 `-8`을 적습니다.

> 사진: b6-level-c | Effect Controls > Volume > Level

끝에서 음악이 뚝 끊기지 않게 서서히 줄이려면, Playhead가 음악 끝에 있는 상태로 Timeline 빈 곳을 한 번 누르고 **Ctrl + Shift + D**를 누릅니다. 음악 끝에 작은 네모가 붙으면 **Ctrl + S**로 저장합니다.

## 다 됐는지 {#s12}

- [ ] Scale이 서서히 커지는 클립이 있다
- [ ] 색이 튀는 클립이 없다
- [ ] 음악이 영상 끝에서 서서히 줄며 끝난다
