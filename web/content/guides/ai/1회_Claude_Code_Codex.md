# 1회. Claude Code · Codex

3강에서는 AI가 내 컴퓨터의 파일과 프로그램을 직접 다뤄 편집합니다. 그 일을 하는 도구가 Claude Code와 Codex입니다. 이번 회에서 둘을 비교해 하나를 골라 설치하고, 첫 지시까지 해 보겠습니다.

## 요금 {#s1}

먼저 비용부터 보겠습니다. 둘 다 월 20달러 플랜입니다.

| 항목 | Claude Code | Codex |
|---|---|---|
| 필요한 구독 | Claude | ChatGPT |
| 입문 | **Pro $20** | **Plus $20** |
| 많이 쓸 때 | Max $100 · Ultra $200 | Pro $100 · $200 · $500 |
| 한도 | 5시간 · 주간 | 5시간 · 주간 |
※ 2026년 11월 3일 공식 요금 페이지 기준 · 월 요금(USD)

요금과 한도는 자주 바뀌니 결제 전에 공식 페이지를 다시 확인하세요: [Claude 요금](https://claude.com/pricing), [Codex 요금](https://learn.chatgpt.com/docs/pricing).

## 성능 {#s2}

같은 20달러라도 차이는 있습니다. 공개된 비교를 보면 Claude Code는 더 잘 해내고, Codex는 같은 작업에 비용이 적게 듭니다.

| 기준 | Claude Code | Codex |
|---|---|---|
| Terminal-Bench 4.0 (2026-10-29) | Opus 5.5 · 65.2% (1위) | GPT-6.1 Sol · 55.1% |
| 같은 작업 1개 API 비용 | $13.11 | $1.82 |
※ 출처: [Vals AI 순위](https://www.vals.ai/benchmarks/terminal-bench-4), [Opus 5.5 · GPT-6.1 Sol 비교](https://computingforgeeks.com/claude-opus-5-5-vs-gpt-6-1-sol/), [Codex · Claude Code 비교](https://www.morphllm.com/comparisons/codex-vs-claude-code)

Terminal-Bench는 터미널에서 여러 단계 작업을 끝까지 해내는지 재는 시험입니다. 이 강의에서 하는 일과 가장 비슷합니다. 구독에서는 돈 대신 한도가 줄기 때문에, 비용이 낮으면 같은 한도로 더 많이 시킵니다.

## 고르기 {#s3}

이제 둘 중 하나를 고르겠습니다. 어느 쪽이든 이 강의의 모든 회를 따라 하는 데 문제없습니다.

| 상황 | 추천 |
|---|---|
| 처음, 하나만 | 둘 중 하나 $20 플랜으로 한 달 |
| 이미 ChatGPT Plus 구독 중 | Codex (추가 결제 없음) |
| 긴 작업, 여러 단계 수정 | Claude Code |
| 파일 100개 변환 같은 반복 | Codex |

## 준비 {#s4}

설치 전에 두 가지를 먼저 깔아 두겠습니다. [Node.js LTS](https://nodejs.org/en/download)와 [Git for Windows](https://git-scm.com/downloads/win)입니다. 이후 명령은 모두 PowerShell에 넣습니다. 시작 메뉴에서 "PowerShell"을 찾아 열면 됩니다. 창 맨 앞에 `PS C:\…`가 보여야 맞습니다.

두 명령을 넣어 버전 번호가 나오면 준비가 끝난 겁니다.

```PowerShell
node --version
git --version
```

## Claude Code 설치 {#s5}

Claude Code를 골랐다면 이 절을, Codex를 골랐다면 다음 절을 따라 합니다. 먼저 [Claude 요금](https://claude.com/pricing)에서 Pro 이상을 결제하고, PowerShell에 설치 명령을 붙여 넣습니다.

```PowerShell
irm https://claude.ai/install.ps1 | iex
```

진행 표시 없이 끝납니다. **새 PowerShell 창**을 열어 버전을 확인하고, 작업 폴더로 이동해 실행합니다. 브라우저가 열리면 로그인합니다.

```PowerShell
claude --version
cd D:\빵집쇼츠
claude
```

로그인 후 입력창이 뜨면 성공입니다. `claude`를 찾을 수 없다고 나오면 창을 닫고 새 창에서 다시 해 보고, 그래도 안 되면 [공식 설치 안내](https://code.claude.com/docs/en/setup)를 봅니다. 터미널이 낯설면 [Claude 데스크톱 앱](https://claude.com/download)의 **Code** 탭에서 같은 일을 합니다.

## Codex 설치 {#s6}

[Codex 요금](https://learn.chatgpt.com/docs/pricing)을 보고 ChatGPT Plus 이상을 결제한 뒤, PowerShell에 붙여 넣습니다.

```PowerShell
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

새 PowerShell 창에서 버전을 확인하고 작업 폴더에서 실행합니다. **Sign in with ChatGPT**로 로그인해서 입력창이 뜨면 성공입니다.

```PowerShell
codex --version
cd D:\빵집쇼츠
codex
```

공식 안내는 [Codex GitHub](https://github.com/openai/codex)에 있습니다.

## 첫 지시 {#s7}

설치가 됐으면 바로 일을 시켜 보겠습니다. 입력창에 파일 목록과 버전을 확인하는 지시를 적습니다.

```지시문
이 폴더에 있는 파일 목록을 표로 보여 줘.
그리고 node, git, ffmpeg가 설치돼 있는지 버전으로 확인해 줘.
없는 건 설치 방법만 알려 주고, 설치는 내가 하라고 할 때 해.
```

파일 표와 버전 목록이 나오면 준비가 끝납니다. AI가 명령을 실행하기 전에 허락을 물으면 내용을 읽고 허용합니다. 처음에는 "허락 없이 모두 실행" 모드를 켜지 마세요. AI가 어떤 명령을 쓰는지 보면서 익히는 게 좋습니다.

## MCP 등록 {#s8}

MCP는 AI가 Premiere나 FilmCraft 같은 프로그램을 다루게 연결하는 방식입니다. 3회와 5회에서 쓰는데, 등록은 AI에게 맡기면 돼요.

```지시문
FilmCraft MCP를 등록해 줘.
실행 파일은 C:\Program Files\FilmCraft\filmcraft-cli.exe, 인자는 mcp.
```

등록한 뒤에는 AI를 다시 시작해야 도구가 보입니다.

## 체크 {#s9}

- [ ] claude --version 또는 codex --version이 나온다
- [ ] 작업 폴더에서 로그인까지 마쳤다
- [ ] 첫 지시로 파일 목록과 버전을 받았다
