# 1장 Project · Timeline · Cut

영상 클립을 Premiere로 가져와 앞뒤를 잘라 15초 안팎으로 맞추고 저장하겠습니다. 시작하기 전에 바탕 화면에 폴더를 하나 만들고(예: `빵집영상`), 쓸 영상·사진·음악을 넣어 둡니다.

## 화면 {#s1}

Premiere를 열면 네 구역이 보입니다. 앞으로 할 일은 모두 이 네 곳에서 일어납니다.

> 사진: b1-edit-c | Premiere의 기본 Editing 화면

| 번호 | 이름 | 하는 일 |
|---|---|---|
| ① | Project 패널 | 가져온 파일 목록 |
| ② | Program Monitor | 완성될 영상 미리보기 |
| ③ | Timeline | 클립을 시간 순서로 놓고 자르는 곳. V1 줄은 영상, A1 줄은 소리 |
| ④ | Effect Controls | 고른 클립의 크기와 움직임을 바꾸는 곳 |

배치가 이 사진과 다르면 메뉴에서 **Window > Workspaces > Editing**을 고르면 됩니다.

## 따라 하기 {#s2}

### New Project {#s3}

먼저 작업 파일을 만들겠습니다. 시작 화면 왼쪽 위 **New Project**를 누르면 창이 열립니다.

> 사진: b1-new-project-c | New Project 창

① **Project name**을 적고 ② **Browse...**로 준비한 폴더를 고른 뒤, ③ **Skip import mode**를 끄고 ④ **Create**를 누릅니다. Skip import mode가 켜져 있으면 다음 단계의 파일 고르는 화면이 나오지 않습니다.

### Import {#s4}

이제 파일을 고르는 Import 화면이 열립니다.

> 사진: b1-import-c | Import 화면

1. ① 위쪽 경로를 준비한 폴더로 바꿉니다.
2. ② 쓸 영상의 썸네일 왼쪽 위 네모를 눌러 체크합니다. 사진과 음악은 2·3장에서 따로 가져오니 여기서는 영상만 고르고, **세로 영상을 가장 먼저** 체크하세요. 첫 클립의 크기로 Sequence(영상 틀)가 만들어집니다.
3. 오른쪽에서 ③ **Copy media**를 끄고 ④ **Create new sequence**를 켠 뒤 이름을 적고 ⑤ **Import**를 누릅니다.

Timeline에 클립이 체크한 순서대로 놓이면 성공입니다.

### Play {#s5}

자르려면 먼저 영상을 보면서 자를 자리를 찾아야 합니다. **Space**로 재생하고 멈춥니다. Timeline 위 파란 세로선이 Playhead인데, 지금 보고 있는 위치입니다.

> 사진: b2-ruler-c | ① Timecode(00:00:05:12는 5초 12프레임) ② Time Ruler ③ Playhead

Time Ruler(②)를 누르면 Playhead가 그 자리로 갑니다. **↑ ↓**는 앞뒤 클립의 시작점으로, **← →**는 한 프레임씩 움직입니다.

키가 안 먹으면 Timeline 빈 곳을 한 번 누르고, 입력기가 영어(A)인지 확인합니다.

### Trim: Q · W {#s6}

자를 자리에 Playhead를 뒀으면 키 하나로 자르겠습니다. 앞을 버리려면 **Q**, 뒤를 버리려면 **W**입니다. 잘린 만큼 뒤 클립이 저절로 당겨 붙습니다. 잘못 잘랐으면 **Ctrl + Z**로 되돌립니다.

> 영상: v1-trim-w | W: Playhead 뒤쪽이 지워지고 다음 클립이 당겨 붙습니다

> 영상: v1-trim-q | Q: 클립 시작부터 Playhead까지 지워지고 당겨 붙습니다

### Delete · Ripple Delete {#s7}

클립을 통째로 뺄 때는 클립을 고르고 **Shift + Delete**를 누릅니다. 뒤 클립까지 당겨져서 빈자리가 남지 않습니다. 그냥 **Delete**만 누르면 자리가 비는데, 그 빈자리를 눌러 한 번 더 Delete하면 메워집니다.

> 영상: v1-ripple | 클립을 골라 Delete → 빈자리가 남음 → 빈자리를 골라 Delete → 뒤 클립이 당겨짐

### 길이 확인 · Save {#s8}

다 잘랐으면 Program Monitor 오른쪽 아래 숫자를 보겠습니다. Sequence 전체 길이입니다. `00:00:15:00` 안팎이면 **Ctrl + S**로 저장합니다. Premiere 창 맨 위 Project 이름 끝에 `*`가 없으면 저장된 것입니다. 다음에 열 때는 시작 화면의 **Recent** 목록에서 고르면 됩니다.

## 다 됐는지 {#s9}

- [ ] Project 파일이 준비한 폴더 안에 있다
- [ ] Timeline 클립 사이에 빈자리가 없다
- [ ] 전체 길이가 15초 안팎
- [ ] Project 이름 끝에 `*`가 없다
