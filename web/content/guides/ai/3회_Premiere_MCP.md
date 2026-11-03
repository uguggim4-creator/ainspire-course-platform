# 3회. Premiere MCP

지난 Premiere 프로젝트를 복사해 영상·자막만 바꾸는 작업을 AI에게. 실제 작업 기록으로.

## 구조 {#s1}

| 부분 | 하는 일 |
|---|---|
| MCP Bridge 패널 | Premiere 안에서 켜 두는 CEP 패널. 임시 폴더를 지켜봐요 |
| 임시 폴더 | `%LOCALAPPDATA%\Temp\premiere-mcp-bridge` — 명령 파일과 결과 파일이 오가요 |
| MCP 서버 | AI Agent 쪽 프로그램. 명령을 파일로 써 넣어요 |
| ExtendScript | Premiere가 실제로 실행하는 스크립트 |

순서: AI가 `command-<번호>.json`을 씀 → 패널이 Premiere에서 실행 → `response-<번호>.json`으로 결과를 돌려줌.

## 연결 {#s2}

1. MCP 서버 폴더와 MCP Bridge 패널을 설치해요. 패널은 `%APPDATA%\Adobe\CEP\extensions\MCPBridgeCEP`에 들어가요.
2. AI Agent 설정에 서버를 등록해요.

```Claude Code 설정 (.claude.json의 mcpServers)
"premiere-pro": {
  "command": "node",
  "args": ["C:/설치폴더/claude-premiere-mcp/dist/index.js"]
}
```

3. Premiere 실행 → **Window > Extensions (Legacy) > MCP Bridge** 열기 → Start.
4. 패널 로그에 **Premiere Pro connection OK**가 나오면 연결 완료.
5. AI Agent를 새로 시작해요. MCP 도구는 세션을 시작할 때만 불러와요.

⚠ 패널의 Watching 경로와 MCP 서버의 임시 폴더(`PREMIERE_TEMP_DIR`)가 같아야 해요. 다르면 명령이 전달되지 않아요.

⚠ 설정의 `args` 경로에 서버 파일이 실제로 있어야 해요. 폴더를 옮기거나 지우면 AI Agent에서 연결 실패로 나와요.

💡 AI가 "연결이 없다"고 하면 패널 로그를 그대로 붙여 넣으세요. 로그를 보고 연결 경로를 찾아요.

## 할 수 있는 것 {#s3}

| 작업 | Premiere 쪽 기능 |
|---|---|
| 시퀀스·트랙·클립 목록 읽기 | `app.project.activeSequence` |
| 작업 전 백업 | `app.project.saveAs()` |
| 영상 파일 바꿔 끼우기 | `projectItem.changeMediaPath()` |
| 특정 시간 화면 저장 | `exportFramePNG` |
| 렌더 | `exportAsMediaDirect()` |

⚠ 기본 자막(Essential Graphics 텍스트)은 스크립트로 글자를 바꿀 수 없어요. 자막을 바꿔야 하면 MOGRT로 만들었거나, 프로젝트 파일을 직접 고치는 방법을 써요(아래 사례).

## 사례: 템플릿 교체 {#s4}

지난 광고(소스 19개, 클립 119개, 64.6초)를 그대로 두고 영상과 자막만 새 광고로 바꾼 작업이에요.

### 1. 방향 잡기 {#s5}

```지시문
지난 프로젝트(V25.prproj)를 복사해서, 트랙·자막 스타일·효과는 그대로 두고
영상과 자막 문구만 새 소스로 바꿔 줘.
원본 프로젝트는 손대지 말고 백업부터 해.
화면 클릭(Computer Use)은 금지.
```

⚠ 처음엔 AI가 새 XML을 만들어 가져오는 방식으로 갔어요. "복사한 다음 교체"라고 방식을 적어야 기존 스타일이 살아요.

### 2. 교체 {#s6}

1. 원본을 `original_V25_untouched.prproj`로 백업.
2. `.prproj`는 압축된 XML이에요. AI가 스크립트로 영상 경로와 자막 문자열만 바꿔요.
3. 자막 글꼴·색·위치·등장 효과, 트랙 구성은 그대로.

### 3. 버전별 수정 {#s7}

| 버전 | 고친 것 | 지시 |
|---|---|---|
| V1 | 기본 교체 | 위 지시문 |
| V2 | 10번 오프라인, 모션 효과 7컷 | "10번 오프라인", "한 영상 안에서 효과가 처음부터 끝까지" |
| V3 | 1·5번 정지 화면, 19초 자막 | "멈춰 있는 영상은 쓰면 안 돼", "19초에 자막이 없어짐" |

💡 버전마다 수정 전 프로젝트를 `live_before_V2.prproj`처럼 남기게 했어요.

### 4. 상태 기록 {#s8}

```current_state.json에 남긴 항목
현재 프로젝트 경로, 시퀀스 이름, 길이·fps
온라인/오프라인 클립 수, 모션 확인 수
렌더 경로, 렌더 오류
확인한 것 / 아직 확인 못 한 것 (예: 음악 이음새)
지켜야 할 것 (예: 화면 클릭 금지)
```

긴 작업은 AI 세션이 끊길 수 있어요. 상태 파일이 있으면 새 세션에서 "current_state.json 읽고 이어서 해"로 다시 시작해요.

## 문제와 해결 {#s9}

| 증상 | 원인 | 해결 |
|---|---|---|
| 클립 오프라인 | 프로젝트는 48kHz 오디오를 기대하는데 새 파일에 오디오가 없음 | 무음 오디오를 넣은 H.264로 다시 만들어 연결 |
| 효과가 중간에 끊김 | 컷을 늘렸는데 키프레임은 예전 길이에서 끝남 | 키프레임을 컷 마지막 프레임까지 |
| 자막이 먼저 사라짐 | 불투명도 0% 키프레임이 컷 끝보다 앞 | 사라지는 효과 제거 |
| 렌더 Unknown Error | 프리셋 경로를 `/` 형식으로 넘김 | Windows 경로(`\`)로 바꿔 렌더 |
| 정지 화면 섞임 | 소스 일부가 사진처럼 멈춤 | FFmpeg `freezedetect`로 찾아 교체(4회) |

## 체크 {#s10}

- [ ] 패널 로그에 Premiere Pro connection OK가 나온다
- [ ] 지시문에 "복사 후 교체", "원본 백업", "화면 클릭 금지"를 적었다
- [ ] 버전마다 수정 전 파일이 남아 있다
- [ ] current_state.json에 확인 못 한 항목까지 적혀 있다
