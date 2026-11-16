# 2장 Image · Text

1장에서 자른 영상 앞에 사진을 넣고, 그 위에 가게 이름을 크게 얹겠습니다.

## 따라 하기: Image {#s1}

### Import {#s2}

Project 패널 빈 곳을 한 번 누르고 **Ctrl + I**를 누르면 파일 창이 열립니다. ① Ctrl을 누른 채 사진을 고르고 ② **열기**를 누릅니다.

> 사진: b3-import-dialog-c | Ctrl + I로 여는 Import 창

### Insert {#s3}

가져온 사진을 Timeline에 끼우겠습니다. Playhead를 넣을 자리에 두고, Project 패널에서 사진 행의 **이름이 아닌 오른쪽 칸**을 한 번 누른 뒤 **,**(쉼표)를 누릅니다. 뒤 클립은 사진 길이만큼 밀려납니다.

> 영상: v2-insert | Playhead를 맨 앞에 두고 사진 행을 고른 뒤 쉼표(,) → 사진이 끼워지고 뒤 클립이 밀려납니다

이름 글자를 누르면 이름 편집 칸이 열려서 쉼표가 이름에 들어갑니다. 그러면 Esc를 누르고 다른 칸을 누릅니다.

### Fill Frame {#s4}

사진을 넣으면 위아래에 검은 띠가 생기기도 합니다. Timeline의 사진 클립을 오른쪽 클릭해서 **Fill frame**을 고르면 화면에 꽉 찹니다. 가장자리는 조금 잘립니다.

> 사진: b3-menu-c | 클립 오른쪽 클릭 메뉴: ① Speed/Duration... ② Fill frame

> 사진: b3-fill-c | Fill frame 적용 결과: 위아래 검은 띠가 없어짐

### Duration {#s5}

사진은 처음에 5초로 들어오는데, 쇼츠에는 깁니다. 2초로 줄이겠습니다. 사진 클립을 오른쪽 클릭해서 **Speed/Duration...**을 열고, ① Duration에 `200`(2초)을 적고 ② **Ripple edit**를 체크한 뒤 ③ **OK**를 누릅니다. Ripple edit를 체크해야 뒤 클립이 당겨 붙습니다.

> 사진: b3-speed-c | ① Duration 200 ② Ripple edit 체크 ③ OK

## 따라 하기: Text {#s6}

### Type Tool {#s7}

이제 사진 위에 글자를 얹겠습니다. 영어(A) 상태에서 **T**를 누르고 Program Monitor에서 글자를 놓을 곳을 눌러 입력합니다. 다 쓰면 마지막 한글이 확정되게 **Space를 한 번** 누르고 **Esc**, 그리고 **V**를 눌러 원래 도구로 돌아옵니다.

> 사진: b4-text-c | Text를 넣은 결과

Timeline의 V1 위 줄(V2)에 보라색 Text 클립이 생깁니다. 글자를 고칠 때는 T를 누르고 글자를 누른 뒤 **Ctrl + A**로 전체를 골라 다시 입력합니다.

### Properties {#s8}

처음 넣은 글자는 작아서 잘 보이지 않습니다. Text 클립을 고르고 오른쪽 위 **Properties** 탭에서 맨 위 T 아이콘 줄을 누르면 글자 설정이 나옵니다.

> 사진: b4-properties-c | ① Font ② Font Size ③ Stroke ④ Align

| 번호 | 항목 | 값 |
|---|---|---|
| ① | Font | 기본 한글 글꼴(예: 맑은 고딕) |
| ② | Font Size | `160` |
| ③ | Stroke | 체크 → 색 네모 → `000000` → 두께 `8` |
| ④ | Align | **Align Center Horizontally** |

Stroke는 기본 색이 흰색이라 체크만 하면 보이지 않습니다. 꼭 검정으로 바꾸세요. 화면에서 가리지 않는 위치·크기 기준과 무료 글꼴 설치는 5장에서 다룹니다.

Text 길이도 사진처럼 **Speed/Duration...**에 `200`을 적어 맞춥니다. 이때는 Ripple edit를 체크하지 않습니다. Text는 위 줄에 혼자 있어서 당길 클립이 없습니다.

### Copy {#s9}

두 번째 Text는 복사해서 글자만 바꾸면 모양이 그대로 유지됩니다. Text 클립을 고르고 **Ctrl + C**, Playhead를 옮겨 **Ctrl + V**를 누른 뒤 T로 글자를 바꿉니다.

사진을 끼운 만큼 전체 길이가 2초 늘어납니다. 15초 안팎으로 다시 맞추는 일은 4장에서 다룹니다. **Ctrl + S**로 저장합니다.

## 다 됐는지 {#s10}

- [ ] 사진이 화면을 꽉 채운다
- [ ] 사진 길이가 2초
- [ ] Text가 가운데에 있고 검은 Stroke가 보인다
- [ ] 두 번째 Text도 같은 모양
