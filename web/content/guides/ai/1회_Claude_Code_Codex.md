# 1회. Claude Code · Codex

요금·성능 비교 → 하나 골라 설치 → 첫 지시.

## 요금 {#s1}

2026년 11월 3일 공식 요금 페이지 기준, 월 요금(USD)이에요.

| 항목 | Claude Code | Codex |
|---|---|---|
| 회사 | Anthropic | OpenAI |
| 필요한 구독 | Claude 구독 (Free는 사용 불가) | ChatGPT 구독 (Free·Go는 가벼운 작업만) |
| 입문 | **Pro $20** (연간 결제 시 $17) | **Plus $20** |
| 많이 쓸 때 | Max $100 (Pro의 5배) · Ultra $200 (Pro의 10배, 5시간 한도 없음) | Pro $100 · $200 · $500 (5시간 한도 없음) |
| 한도 | 5시간 · 주간 한도. Claude 앱 대화와 함께 줄어요 | 5시간 · 주간 한도. 크레딧을 사서 늘릴 수 있어요 |
| 주요 모델 | Claude Opus 5.5 · Sonnet 5.5 | GPT-6.1 Sol · GPT-6 Luna |

⚠ 요금과 한도는 자주 바뀌어요. 결제 전에 공식 페이지에서 다시 확인하세요: [Claude 요금](https://claude.com/pricing), [Codex 요금](https://learn.chatgpt.com/docs/pricing).

## 성능 {#s2}

| 기준 | Claude Code | Codex |
|---|---|---|
| Terminal-Bench 4.0 (Vals AI, 2026-10-29) | Opus 5.5 · 65.2% (1위) | GPT-6.1 Sol · 55.1% |
| 같은 작업 1개 API 비용 (Artificial Analysis) | $13.11 | $1.82 |

- **Terminal-Bench:** 터미널에서 여러 단계 작업을 끝까지 해내는지 재는 시험이에요. 이 강의에서 하는 일(파일 찾기, 명령 실행, 결과 확인)과 가장 비슷해요.
- **API 비용:** 구독에서는 돈 대신 한도가 줄어요. 비용이 낮으면 같은 한도로 더 많이 시킬 수 있어요.
- 출처: [Terminal-Bench 4.0 순위 (Vals AI)](https://www.vals.ai/benchmarks/terminal-bench-4), [Opus 5.5 · GPT-6.1 Sol 비교](https://computingforgeeks.com/claude-opus-5-5-vs-gpt-6-1-sol/), [Codex · Claude Code 비교](https://www.morphllm.com/comparisons/codex-vs-claude-code)

## 고르기 {#s3}

| 상황 | 추천 |
|---|---|
| 처음, 하나만 | 둘 중 하나 $20 플랜. 한 달 써 보고 결정 |
| 이미 ChatGPT Plus 구독 중 | Codex부터 (추가 결제 없음) |
| 긴 작업 (프로젝트 교체, 여러 단계 수정) | Claude Code |
| 같은 작업 반복 (파일 100개 변환) | Codex |

💡 3강 3회의 템플릿 교체 사례는 Codex로, 이 강의 사이트는 Claude Code로 만들었어요. 둘 다 이 강의의 모든 회를 따라 할 수 있어요.

## 준비 {#s4}

| 도구 | 왜 필요한가 | 확인 명령 |
|---|---|---|
| PowerShell | 설치 명령을 넣는 창. 시작 메뉴에서 "PowerShell" | — |
| Node.js (LTS) | MCP 서버, capcut-cli 실행 · [받기](https://nodejs.org/en/download) | `node --version` |
| Git for Windows | Claude Code가 Bash 명령을 쓸 때 · [받기](https://git-scm.com/downloads/win) | `git --version` |

⚠ 창 맨 앞에 `PS C:\…`가 보여야 PowerShell이에요. `PS` 없이 `C:\…`만 보이면 CMD라서 아래 명령이 안 돼요.

## Claude Code 설치 {#s5}

1. [Claude 요금](https://claude.com/pricing)에서 Pro 이상 결제.
2. PowerShell에 붙여 넣기:

```PowerShell
irm https://claude.ai/install.ps1 | iex
```

3. 진행 표시 없이 끝나요. **새 PowerShell 창**을 열고 확인:

```PowerShell
claude --version
```

4. 작업 폴더로 이동해서 실행 → 브라우저가 열리면 로그인:

```PowerShell
cd D:\빵집쇼츠
claude
```

✅ `2.1.xxx (Claude Code)`처럼 버전이 나오고, 로그인 후 입력창이 뜨면 성공.

💡 터미널이 낯설면 [Claude 데스크톱 앱](https://claude.com/download)의 **Code** 탭에서 같은 일을 할 수 있어요. 공식 설치 안내: [Claude Code 설치](https://code.claude.com/docs/en/setup)

⚠ `claude`를 찾을 수 없다고 나오면 설치 창을 닫고 새 창에서 다시 해 보세요. 그래도 안 되면 `claude doctor`.

## Codex 설치 {#s6}

1. [Codex 요금](https://learn.chatgpt.com/docs/pricing)을 보고 ChatGPT Plus 이상 결제 (Free로도 설치·로그인은 돼요).
2. PowerShell에 붙여 넣기:

```PowerShell
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

Node.js가 있으면 이 방법도 같아요:

```PowerShell
npm install -g @openai/codex
```

3. 새 PowerShell 창에서 확인 → 작업 폴더에서 실행 → **Sign in with ChatGPT**:

```PowerShell
codex --version
cd D:\빵집쇼츠
codex
```

✅ `codex-cli 0.xxx`가 나오고, 로그인 후 입력창이 뜨면 성공.

💡 데스크톱 앱은 `codex app`으로 열거나 [Codex 웹](https://chatgpt.com/codex)에서 받아요. 공식 설치 안내: [Codex GitHub](https://github.com/openai/codex)

## 첫 지시 {#s7}

```지시문
이 폴더에 있는 파일 목록을 표로 보여 줘.
그리고 node, git, ffmpeg가 설치돼 있는지 버전으로 확인해 줘.
없는 건 설치 방법만 알려 주고, 설치는 내가 하라고 할 때 해.
```

✅ 파일 표와 버전 목록이 나오면 준비 끝. AI가 명령을 실행하기 전에 허락을 물으면 내용을 읽고 허용해요.

⚠ 처음에는 "허락 없이 모두 실행" 모드를 켜지 마세요. AI가 어떤 명령을 쓰는지 보면서 익히는 게 이 강의의 목표예요.

## MCP 등록 {#s8}

3회(Premiere), 5회(ArtCraft)에서 쓰는 MCP 서버를 AI에 연결하는 명령이에요.

| 항목 | Claude Code | Codex |
|---|---|---|
| 등록 | `claude mcp add <이름> -- <실행 명령>` | `codex mcp add <이름> -- <실행 명령>` |
| 목록 | `claude mcp list` | `codex mcp list` |
| 설정 파일 | `%USERPROFILE%\.claude.json` | `%USERPROFILE%\.codex\config.toml` |

```예: FilmCraft 등록 (Claude Code)
claude mcp add filmcraft -- "C:\Program Files\FilmCraft\filmcraft-cli.exe" mcp
```

💡 명령을 몰라도 "FilmCraft MCP를 등록해 줘. 실행 파일은 C:\Program Files\FilmCraft\filmcraft-cli.exe, 인자는 mcp"라고 지시하면 AI가 등록해요. 등록 후에는 AI를 다시 시작해야 도구가 보여요.

## 체크 {#s9}

- [ ] 요금 표를 보고 플랜을 골랐다
- [ ] claude --version 또는 codex --version이 나온다
- [ ] 작업 폴더에서 로그인까지 마쳤다
- [ ] 첫 지시로 파일 목록과 node·git·ffmpeg 버전을 받았다
