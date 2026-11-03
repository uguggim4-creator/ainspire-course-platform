# 1회. Project · Timeline · Cut

New Project → Import → 앞뒤 자르기 → 15초 안팎으로.
**준비:** 바탕 화면에 폴더 하나(예: `빵집영상`)를 만들고 쓸 영상·사진·음악을 넣어 두세요. 파일 이름은 내용을 알 수 있게 바꿔 두세요(예: `영상1_반죽.mp4`).

## 화면 {#s1}

> 사진: b1-edit | Premiere의 기본 Editing 화면

| 번호 | 이름 | 하는 일 |
|---|---|---|
| ① | Project 패널 | 가져온 파일 목록 |
| ② | Program Monitor | 완성될 영상 미리보기 |
| ③ | Timeline | 클립을 시간 순서로 놓고 자르는 곳. V1 줄은 영상, A1 줄은 소리 |
| ④ | Effect Controls · Lumetri Color | 고른 클립의 크기·움직임·색을 바꾸는 곳(2·3회) |

💡 화면 배치가 이 사진과 다르면 메뉴 **Window > Workspaces > Editing**.

## 따라 하기 {#s2}

### New Project {#s3}

> 사진: b1-new-project | New Project 창

1. 시작 화면 왼쪽 위 **New Project**.
2. ① **Project name** 입력 ② **Location** 옆 **Browse...**로 준비한 폴더 선택.
3. ③ **Skip import mode** 체크 해제 ④ **Create**.

⚠ Skip import mode가 켜져 있으면 파일을 고르는 Import 화면 없이 빈 화면이 열려요.

### Import {#s4}

> 사진: b1-import | Import 화면

1. ① 위쪽 경로를 준비한 폴더로.
2. ② 쓸 영상의 썸네일 왼쪽 위 네모를 눌러 체크. **세로 영상을 가장 먼저** 체크하세요. 첫 클립의 크기로 Sequence(영상 틀)가 만들어져요.
3. 오른쪽 ③ **Copy media** 끄기 ④ **Create new sequence** 켜고 Name 입력 ⑤ **Import**.

✅ Editing 화면으로 바뀌고 Timeline에 클립이 체크한 순서대로 놓이면 성공.

### Play {#s5}

> 사진: b2-ruler | ① Timecode(지금 위치) ② Time Ruler ③ Playhead

- **Space**: 재생 / 정지.
- **Time Ruler**(②)를 누르면 Playhead(③)가 그 자리로 가요.
- **↑ ↓**: 앞 / 다음 클립의 시작점으로. **← →**: 한 프레임씩.
- **\**(백슬래시, Enter 위 ₩ 키): Sequence 전체를 Timeline 폭에 맞춰 보기.
- Timecode `00:00:05:12` = 5초 12프레임.

⚠ 키가 안 먹으면 ① Timeline 빈 곳을 한 번 누르고 ② 입력기가 영어(A)인지 확인하세요.

### Trim: Q · W {#s6}

> 영상: v1-trim-w | W: Playhead 뒤쪽이 지워지고 다음 클립이 당겨 붙어요

> 영상: v1-trim-q | Q: 클립 시작부터 Playhead까지 지워지고 당겨 붙어요

1. 자를 자리에 Playhead를 둬요(Space로 보다가 멈추고 ← →로 맞추기).
2. 앞을 버리면 **Q**, 뒤를 버리면 **W**.

💡 키보드에서 Q는 왼쪽(앞), W는 오른쪽(뒤)이에요.

### Delete · Ripple Delete {#s7}

> 영상: v1-ripple | 클립을 골라 Delete → 빈자리(Gap)가 남음 → 빈자리를 골라 Delete → 뒤 클립이 당겨짐

- **Delete**: 클립만 지우고 자리는 비워 둬요.
- 빈자리를 눌러 **Delete**: 뒤 클립을 당겨 메워요.
- 클립을 고르고 **Shift + Delete**(Ripple Delete): 두 단계를 한 번에.

⚠ 빈자리는 V1과 A1 줄이 둘 다 비어 있어야 지워져요. A1에 소리가 남아 있으면 그것도 골라 Delete.

### 길이 확인 · Save {#s8}

1. Program Monitor 오른쪽 아래 숫자가 Sequence 전체 길이예요. `00:00:15:00` 안팎이면 좋아요.
2. **Ctrl + S**. Premiere 창 맨 위 Project 이름 끝에 `*`가 없으면 저장된 거예요.
3. 다시 열 때: 시작 화면 **Recent** 목록, 또는 **File > Open Project**.

## 다 됐는지 {#s9}

- [ ] Project 파일이 준비한 폴더 안에 있다
- [ ] Timeline 클립 사이에 빈자리가 없다
- [ ] 전체 길이가 15초 안팎
- [ ] Project 이름 끝에 `*`가 없다

## 연습 {#s10}
클립마다 지루한 앞(Q)과 이상한 끝(W)을 잘라 15초 안팎으로 맞추고 Ctrl + S.
