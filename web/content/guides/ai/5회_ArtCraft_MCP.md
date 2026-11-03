# 5회. ArtCraft MCP

FilmCraft에서 Import → Sequence → Fill frame → Export를 지시문만으로.

## ArtCraft {#s1}

| 앱 | 하는 일 | MCP 실행 파일 |
|---|---|---|
| FilmCraft | 영상 편집 (Premiere와 비슷한 구조) | `filmcraft-cli.exe mcp` |
| PhotoCraft | 이미지 편집 | `photocraft-cli.exe mcp` |
| DesignCraft | 페이지 레이아웃 | `designcraft-cli.exe mcp` |

받는 곳: [ArtCraft](https://getartcraft.com) · [FilmCraft](https://getartcraft.com/apps/filmcraft)

## 연결 {#s2}

1. FilmCraft를 설치해요. 기본 위치는 `C:\Program Files\FilmCraft`.
2. AI Agent 설정에 등록해요.

```Claude Code 설정 (.claude.json의 mcpServers)
"filmcraft": {
  "command": "C:\Program Files\FilmCraft\filmcraft-cli.exe",
  "args": ["mcp"]
}
```

3. AI Agent를 새로 시작해요.
4. "filmcraft 연결됐는지 command_list로 확인해 줘" → 명령 목록이 나오면 완료.

💡 FilmCraft 창을 열지 않아도 돼요. AI가 화면 없이 편집기를 움직여요.

## 도구 {#s3}

| 도구 | 하는 일 |
|---|---|
| `command_list` | 쓸 수 있는 명령과 값 찾기 (예: "fill" 검색) |
| `command_run` | 명령 하나 실행. Undo 가능 |
| `media_import` | 영상·이미지·음악 가져오기 |
| `sequence_inspect` | 트랙·클립·길이 읽기 |
| `render_frame` | 특정 초의 화면을 이미지로 |
| `file.exportMedia` | 영상으로 내보내기 |

💡 시간은 ticks 단위예요(1초 = 254016000000). 지시할 때는 그냥 "9초"라고 하면 AI가 바꿔요.

## 따라 하기 {#s4}

> 영상: a4-filmcraft | AI가 FilmCraft로 만든 결과: 영상 3개 → 1080x1920 시퀀스 → 가로 영상 Fill frame → 720x1280 내보내기

### Import {#s5}

```지시문
filmcraft로 source의 01_반죽, 03_단팥빵, 04_케이크를 가져와 줘.
```

AI가 `media_import`를 실행하고 각 파일의 번호(item)를 받아요.

### Sequence {#s6}

```지시문
그 세 개로 "AI 편집 데모" 시퀀스를 만들어 줘. 1080x1920, 30fps.
```

```AI가 실행한 명령
file.newSequence {"name":"AI 편집 데모","width":1080,"height":1920,"fps":30,"fromItems":[1,2,3]}
```

### Fill frame {#s7}

```지시문
9초 화면을 보여 줘.
```

케이크 영상만 가로(1280x720)라 위아래가 검게 비어 있어요.

```지시문
가로 영상이 세로 화면을 꽉 채우게 해 줘.
```

```AI가 실행한 명령
clip.fillFrame {"clips":[18]}  →  scale 266.7
```

2강 2회의 **Set to Frame Size / Fill frame**과 같은 기능이에요.

### Export {#s8}

```지시문
720x1280, H.264로 export/ai_demo.mp4에 내보내 줘.
```

```AI가 실행한 명령
file.exportMedia {"path":"export/ai_demo.mp4","format":"h264","width":720,"height":1280,"crf":26,"wait":true}
→ 360 frames, 12초
```

## 이럴 때 {#s9}

| 상황 | 지시 |
|---|---|
| 명령 이름을 모를 때 | "command_list에서 'caption' 들어간 명령 찾아 줘" |
| 결과가 이상할 때 | "sequence_inspect로 V1 클립 길이랑 scale 보여 줘" |
| 되돌릴 때 | "방금 명령 Undo 해 줘" |
| Premiere로 넘길 때 | "file.exportFcp7Xml로 XML 내보내 줘" → Premiere에서 Import |

## 체크 {#s10}

- [ ] command_list가 나온다
- [ ] Import → Sequence → Fill frame → Export를 지시문만으로 했다
- [ ] render_frame으로 중간 화면을 확인했다
