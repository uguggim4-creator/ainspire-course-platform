# 5회. ArtCraft MCP

Premiere가 없어도 AI에게 편집을 맡길 수 있습니다. FilmCraft는 Premiere와 구조가 비슷한 편집기인데, 창을 열지 않아도 AI가 명령으로 움직여요.

## ArtCraft {#s1}

FilmCraft는 ArtCraft에서 만든 앱 중 영상 편집을 맡은 앱입니다. [FilmCraft 받기](https://getartcraft.com/apps/filmcraft)에서 내려받아 설치하면 기본 위치는 `C:\Program Files\FilmCraft`입니다.

## 연결 {#s2}

설치한 뒤 AI에게 등록을 맡깁니다. AI를 새로 시작하고 명령 목록이 나오면 연결된 겁니다.

```지시문
FilmCraft MCP를 등록해 줘.
실행 파일은 C:\Program Files\FilmCraft\filmcraft-cli.exe, 인자는 mcp.
```

```지시문
filmcraft 연결됐는지 command_list로 확인해 줘.
```

## 따라 하기 {#s4}

영상 세 개로 세로 영상을 만드는 과정을 지시문만으로 해 봅니다. 이런 결과가 나옵니다.

> 영상: a4-filmcraft | AI가 FilmCraft로 만든 결과: 영상 3개 → 세로 시퀀스 → 가로 영상 꽉 채우기 → 내보내기

### Import {#s5}

먼저 파일을 가져옵니다.

```지시문
filmcraft로 source의 01_반죽, 03_단팥빵, 04_케이크를 가져와 줘.
```

### Sequence {#s6}

가져온 파일로 세로 시퀀스를 만듭니다.

```지시문
그 세 개로 "AI 편집 데모" 시퀀스를 만들어 줘. 1080x1920, 30fps.
```

### Fill frame {#s7}

만든 시퀀스의 화면을 봅니다. 눈으로 확인하고 싶은 시간을 말하면 이미지로 보여 줘요.

```지시문
9초 화면을 보여 줘.
```

케이크 영상만 가로라 위아래가 검게 비어 있습니다. 2강 2회의 Fill frame과 같은 일을 시킵니다.

```지시문
가로 영상이 세로 화면을 꽉 채우게 해 줘.
```

### Export {#s8}

화면이 맞으면 내보냅니다.

```지시문
720x1280, H.264로 export/ai_demo.mp4에 내보내 줘.
```

## 이럴 때 {#s9}

중간에 막히면 이렇게 묻습니다.

| 상황 | 지시 |
|---|---|
| 명령 이름을 모를 때 | "command_list에서 'caption' 들어간 명령 찾아 줘" |
| 결과가 이상할 때 | "sequence_inspect로 V1 클립 길이랑 scale 보여 줘" |
| 되돌릴 때 | "방금 명령 Undo 해 줘" |
| Premiere로 넘길 때 | "file.exportFcp7Xml로 XML 내보내 줘" |

## 체크 {#s10}

- [ ] command_list가 나온다
- [ ] 가져오기부터 내보내기까지 지시문만으로 했다
- [ ] 중간 화면을 이미지로 확인했다
