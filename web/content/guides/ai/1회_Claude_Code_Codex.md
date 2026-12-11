# 1장 Claude Code · Codex

4강에서는 AI가 내 컴퓨터의 파일과 프로그램을 직접 다뤄 편집합니다. 그 일을 하는 도구가 Claude Code와 Codex입니다. 먼저 공통 준비 도구를 깔고, 둘 중 하나를 골라 설치한 뒤 첫 지시까지 해 보겠습니다.

## 준비 {#s4}

이후 명령은 글자로 프로그램을 실행하는 창인 **PowerShell**(터미널)에 넣습니다. 설치 전에 [Node.js LTS](https://nodejs.org/en/download)와 [Git for Windows](https://git-scm.com/downloads/win) 두 가지를 먼저 깔아 두겠습니다. 설치 창이 열리면 설정을 바꾸지 말고 **Next**와 **Install**만 눌러 끝까지 넘깁니다.

설치가 끝난 뒤 시작 메뉴에서 **PowerShell**을 찾아 엽니다. 창 맨 앞에 `PS C:\…`가 보여야 맞습니다. 아래 두 줄을 복사해 PowerShell 창에서 마우스 오른쪽 클릭(또는 **Ctrl + V**)으로 붙여 넣고 **Enter**를 누릅니다.

```PowerShell
node --version
git --version
```

버전 숫자가 나오면 성공입니다. 빨간 오류 글자가 나오면 설치 전에 열어 둔 창일 수 있으니 PowerShell을 닫고 새로 열어 다시 입력합니다. 그래도 안 나오면 컴퓨터를 다시 시작한 뒤 확인합니다.

이어서 이번 강의에서 쓸 작업 폴더(`C:\빵집쇼츠`)를 미리 만들겠습니다. `mkdir`는 새 폴더를 만드는 명령이고, `cd`는 그 폴더로 이동하는 명령입니다.

```PowerShell
mkdir C:\빵집쇼츠
cd C:\빵집쇼츠
```

창 맨 앞이 `PS C:\빵집쇼츠>`로 바뀌면 준비가 끝난 것입니다. 파일 탐색기의 **내 PC > 로컬 디스크 (C:) > 빵집쇼츠**와 같은 폴더입니다.

## 고르기 {#s3}

이제 Claude Code와 Codex 중 하나를 고르겠습니다. 둘 다 월 20달러 안팎의 유료 플랜(Claude **Pro $22**, ChatGPT **Plus $20**)부터 쓸 수 있으며, 어느 쪽을 골라도 이 강의의 모든 장을 따라 합니다.

| 상황 | 추천 |
|---|---|
| 처음, 하나만 | 둘 중 하나 기본 유료 플랜으로 한 달 |
| 이미 ChatGPT Plus 구독 중 | Codex (추가 결제 없음) |
| 긴 작업, 여러 단계 수정 | Claude Code |
| 파일 여러 개 변환 같은 반복 | Codex |

긴 작업을 여러 단계로 고쳐 나갈 때는 Claude Code가 강하고, 같은 사용 한도로 반복 작업을 많이 시킬 때는 Codex가 유리합니다. 요금과 한도는 자주 바뀌니 결제 전에 [Claude 요금](https://claude.com/pricing), [Codex 요금](https://learn.chatgpt.com/docs/pricing) 공식 페이지를 확인하세요.

## Claude Code 설치 {#s5}

Claude Code를 골랐다면 이 절을, Codex를 골랐다면 다음 절을 따라 합니다. 먼저 [Claude 요금](https://claude.com/pricing)에서 Pro 이상을 결제하고, PowerShell에 설치 명령을 붙여 넣습니다.

```PowerShell
irm https://claude.ai/install.ps1 | iex
```

진행 표시 없이 끝납니다. 기존 창을 닫고 **새 PowerShell 창**을 열어 버전을 확인한 뒤, 작업 폴더로 이동해 실행합니다. 브라우저가 열리면 로그인합니다.

```PowerShell
claude --version
cd C:\빵집쇼츠
claude
```

로그인 후 입력창이 뜨면 성공입니다. `claude`를 찾을 수 없다고 나오면 창을 닫고 새 창에서 다시 해 보고, 그래도 안 되면 [공식 설치 안내](https://code.claude.com/docs/en/setup)를 봅니다. 터미널이 낯설면 [Claude 데스크톱 앱](https://claude.com/download)의 **Code** 탭에서 같은 일을 합니다.

## Codex 설치 {#s6}

[Codex 요금](https://learn.chatgpt.com/docs/pricing)을 보고 ChatGPT Plus 이상을 결제한 뒤, PowerShell에 붙여 넣습니다.

```PowerShell
powershell -ExecutionPolicy ByPass -c "irm https://chatgpt.com/codex/install.ps1 | iex"
```

기존 창을 닫고 **새 PowerShell 창**을 열어 버전을 확인한 뒤 작업 폴더에서 실행합니다. **Sign in with ChatGPT**로 로그인해서 입력창이 뜨면 성공입니다.

```PowerShell
codex --version
cd C:\빵집쇼츠
codex
```

`codex`를 찾을 수 없다고 나오면 창을 닫고 새 창에서 다시 해 보고, 그래도 안 되면 [Codex GitHub](https://github.com/openai/codex) 안내를 확인합니다.

## 첫 지시 {#s7}

설치가 됐으면 바로 일을 시켜 보겠습니다. AI 입력창에 파일 목록과 버전을 확인하는 지시를 적습니다.

```지시문
이 폴더에 있는 파일 목록을 표로 보여 줘.
그리고 node, git, ffmpeg가 설치돼 있는지 버전으로 확인해 줘.
없는 건 설치 방법만 알려 주고, 설치는 내가 하라고 할 때 해.
```

폴더 확인 결과와 버전 목록이 나오면 성공입니다. AI가 명령을 실행하기 전에 허락을 물으면 내용을 읽고 허용합니다. 처음에는 "허락 없이 모두 실행" 모드를 켜지 마세요. AI가 어떤 명령을 쓰는지 보면서 익히는 편이 안전합니다.

작업을 마치고 AI를 끝낼 때는 입력창에 `/exit`를 넣고 Enter를 누르거나 **Ctrl + C**를 두 번 누릅니다. 다음에 다시 시작할 때는 PowerShell을 열고 `cd C:\빵집쇼츠`로 이동한 뒤 `claude` 또는 `codex`를 입력합니다.

## 체크 {#s9}

- [ ] node --version과 git --version 숫자가 나온다
- [ ] claude --version 또는 codex --version이 나온다
- [ ] C:\빵집쇼츠 폴더에서 로그인하고 첫 지시 결과를 받았다
- [ ] /exit 또는 Ctrl + C로 AI를 끝내고 다시 켤 수 있다
