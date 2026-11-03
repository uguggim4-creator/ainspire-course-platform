# 2회. Image · Text

사진 넣기 → 화면 채우기 → 2초. 가게 이름 Text는 크게, 테두리 두르기.

## 따라 하기: Image {#s1}

### Import {#s2}

> 사진: b3-import-dialog | Ctrl + I로 여는 Import 창

1. Project 패널 빈 곳을 한 번 누르고 **Ctrl + I**.
2. ① Ctrl을 누른 채 사진을 여러 장 고르고 ② **열기**.

✅ Project 패널에 보라색 표시가 붙은 사진이 생기면 성공.

### Insert {#s3}

> 영상: v2-insert | Playhead를 맨 앞에 두고 Project의 사진 행을 고른 뒤 쉼표(,) → 사진이 끼워지고 뒤 클립이 밀려나요

1. Playhead를 넣을 자리로(맨 앞이면 Time Ruler 맨 왼쪽).
2. Project 패널에서 사진 행의 **이름이 아닌 오른쪽 칸**(Frame Rate 등)을 한 번 누르기.
3. **,**(쉼표).

⚠ 이름 글자를 누르면 이름 편집 칸이 열려요. 그 상태로 쉼표를 누르면 이름이 바뀌어요. Esc 후 다른 칸을 누르세요.
💡 **,**(Insert)는 뒤 클립을 밀어내고, **.**(Overwrite)는 그 자리를 덮어써요. 음악은 3회에서 **.**로 넣어요.

### Fill Frame {#s4}

> 사진: b3-menu | 클립 오른쪽 클릭 메뉴: ① Speed/Duration... ② Fill frame

> 사진: b3-fill | Fill frame 적용 결과: 위아래 검은 띠가 없어짐

1. Timeline의 사진 클립을 오른쪽 클릭.
2. **Fill frame**. 바로 위 Scale to Frame Size, Fit to frame과 다른 메뉴예요.

✅ Program Monitor에 검은 띠가 없으면 성공. 가장자리는 조금 잘려요.

💡 꽉 채운 크기를 숫자로 고치려면 **Effect Controls > Motion > Scale**.

> 사진: b3-effect-controls | ① Effect Controls 탭 ② Motion > Scale

### Duration {#s5}

> 사진: b3-speed | ① Duration 200 ② Ripple edit 체크 ③ OK

사진은 처음에 5초로 들어가요. 2초로 줄여요.
1. 사진 클립 오른쪽 클릭 > **Speed/Duration...**.
2. ① **Duration** 칸에 `200`(=2초) ② **Ripple edit (shift trailing clips)** 체크 ③ **OK**.

✅ 사진이 2초로 줄고 뒤 클립이 당겨 붙으면 성공.

## 따라 하기: Text {#s6}

### Type Tool {#s7}

> 사진: b4-text | Text를 넣고 꾸민 결과

1. 영어(A) 상태에서 **T**. 커서가 I 모양이 돼요.
2. Program Monitor에서 글자를 놓을 곳을 한 번 누르고 입력.
3. 마지막 한글이 확정되게 **Space 한 번 → Esc**. 그다음 **V**로 Selection Tool에 돌아와요.

✅ Timeline V1 위 줄(V2)에 보라색 Text 클립이 생기면 성공.
⚠ 고칠 때: T → 글자를 누르고 **Ctrl + A** → 다시 입력.

### Properties {#s8}

> 사진: b4-properties | Properties 패널: ① Font ② Font Size ③ Stroke ④ Align

Text 클립을 고르고 오른쪽 위 **Properties** 탭 → 맨 위 Text 레이어(T 아이콘 줄)를 한 번 누르면 **Text** 묶음이 나와요.

| 번호 | 항목 | 값 |
|---|---|---|
| ① | Font | 한글 글꼴(예: G마켓 산스). 기본값은 영문 글꼴이라 한글이 어색해요. 무료 글꼴 고르기·설치는 5회 |
| ② | Font Size | `160` |
| ③ | Appearance > Stroke | 체크 → 색 네모 → 열린 창의 # 칸에 `000000`(검정) → OK → 두께 `8` |
| ④ | Align and Transform > Align | **Align Center Horizontally** |

⚠ Stroke 기본 색은 **흰색**이라 체크만 하면 안 보여요.
⚠ ④ 옆 Align Center Vertically를 누르면 글자가 화면 한가운데로 내려가요. 버튼 위에 마우스를 올려 이름을 확인하세요.

💡 Text 길이도 오른쪽 클릭 > **Speed/Duration...** > `200`. 이때는 **Ripple edit를 체크하지 않아요**. Text는 위 줄에 혼자 있어서 당길 게 없어요.

### Copy {#s9}

같은 모양의 두 번째 Text는 복사해서 글자만 바꿔요.
1. Text 클립 선택 → **Ctrl + C**.
2. Playhead를 넣을 곳으로 → **Ctrl + V**. 원래 Text와 같은 위 줄에 붙어요.
3. T → 글자 클릭 → Ctrl + A → 새 글자 → Space → Esc → V.

## 다 됐는지 {#s10}

- [ ] 사진이 화면을 꽉 채운다(검은 띠 없음)
- [ ] 사진 길이가 2초
- [ ] Text가 가운데, 검은 Stroke가 보인다
- [ ] 두 번째 Text도 같은 모양

## 연습 {#s11}
사진 한 장을 다른 영상 앞에 Insert → Fill frame → Duration 200. 그 위에 Copy로 두 번째 Text를 넣고 Ctrl + S.
