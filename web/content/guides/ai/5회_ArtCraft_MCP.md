# 4장 FilmCraft MCP

이번 장에서는 Premiere 없이 AI에게 편집을 맡기겠습니다. **MCP**는 AI가 외부 프로그램을 직접 다루게 연결하는 통로입니다. 창을 열지 않아도 AI 명령으로 움직이는 편집기인 **FilmCraft**를 MCP로 연결해 보겠습니다.

## FilmCraft {#s1}

FilmCraft는 ArtCraft 사이트에서 제공하는 영상 편집 앱입니다. [FilmCraft 받기](https://getartcraft.com/apps/filmcraft)에서 내려받아 설치하면 기본 위치는 `C:\Program Files\FilmCraft`입니다.

## 연결 {#s2}

설치한 뒤 `C:\빵집쇼츠`에서 켠 AI에게 등록을 맡깁니다.

```지시문
FilmCraft MCP를 등록해 줘.
실행 파일은 C:\Program Files\FilmCraft\filmcraft-cli.exe, 인자는 mcp.
```

등록한 뒤에는 `/exit`로 AI를 끝내고 다시 `claude` 또는 `codex`로 켜야 새 도구가 보입니다. 다시 켠 뒤 명령 목록이 나오는지 확인합니다.

```지시문
filmcraft 연결됐는지 command_list로 확인해 줘.
```

## 따라 하기 {#s4}

영상 세 개로 세로 영상을 만드는 과정을 지시문만으로 해 보겠습니다. 파일 이름은 `source` 폴더에 있는 내 영상 세 개(가로 영상이 있으면 세 번째에 배치)로 바꿔 적습니다.

> 영상: a4-filmcraft | AI가 FilmCraft로 만든 결과: 영상 3개 → 세로 시퀀스 → 가로 영상 꽉 채우기 → 내보내기

### Import {#s5}

먼저 원본 파일을 가져오겠습니다.

```지시문
filmcraft로 source의 01_반죽.mp4, 03_단팥빵.mp4, 04_케이크.mp4를 가져와 줘. (원본은 읽기만)
```

### Sequence {#s6}

가져온 세 파일을 4초씩 이어 붙인 12초 세로 시퀀스를 만듭니다.

```지시문
가져온 세 개를 순서대로 앞 4초씩 잘라 이어 붙여서 "AI 편집 데모" 시퀀스를 만들어 줘. 1080x1920, 30fps.
```

### Fill frame {#s7}

만든 시퀀스에서 세 번째 영상이 나오는 `9초` 화면을 확인하겠습니다(내 클립이 4초보다 짧으면 세 번째 영상이 놓인 시간대의 초를 적습니다).

```지시문
9초 화면을 이미지로 보여 줘.
```

가로 영상이라 위아래가 검게 비어 있으면 2강 2장의 Fill frame과 같은 일을 시킵니다.

```지시문
세 번째 가로 영상이 세로 화면을 꽉 채우게 해 줘.
```

### Export {#s8}

화면이 맞으면 시퀀스와 같은 해상도로 내보냅니다.

```지시문
1080x1920, H.264로 export/ai_demo.mp4에 내보내 줘.
```

## 이럴 때 {#s9}

중간에 막히면 AI에게 바로 묻습니다. 마지막 줄의 `XML`은 편집 타임라인 구성을 Premiere로 넘길 때 쓰는 교환 파일입니다.

| 상황 | 지시 |
|---|---|
| 명령 이름을 모를 때 | "command_list에서 'caption' 들어간 명령 찾아 줘" |
| 결과가 이상할 때 | "sequence_inspect로 V1 클립 길이랑 scale 보여 줘" |
| 되돌릴 때 | "방금 명령 Undo 해 줘" |
| Premiere로 넘길 때 | "file.exportFcp7Xml로 XML 내보내 줘" |

## 체크 {#s10}

- [ ] AI를 다시 켠 뒤 command_list가 나온다
- [ ] 가져오기부터 export/ai_demo.mp4(1080x1920) 내보내기까지 지시문만으로 마쳤다
- [ ] 중간 화면을 이미지로 뽑아 검은 여백을 확인했다
