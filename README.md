# <img src="icon.png" width="40" align="top" alt=""> linkbrief-mcp

**한국어** | [English](README.en.md)

[![npm](https://img.shields.io/npm/v/linkbrief-mcp)](https://www.npmjs.com/package/linkbrief-mcp)
[![test](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml)
[![live check](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)
[![license](https://img.shields.io/npm/l/linkbrief-mcp)](LICENSE)

**AI 에이전트에게 링크만 주세요. 페이지가 아니라 본문을 가져옵니다. 다른 도구가 못 여는 국내 사이트, 못 읽는 문서까지, 군더더기는 훨씬 적게.**

linkbrief는 Claude, Codex, Cursor 등 MCP 에이전트용 서버입니다. 웹 페이지, PDF, Office 문서를 **내 PC에서 직접** 가져와 본문만 깔끔한 Markdown으로 넘깁니다. 제목·출처·작성자·작성일도 함께 붙습니다.

![프랑스어 위키백과 글을 linkbrief로 가져와 Claude가 한국어로 요약하는 예시](docs/images/usage.png)

<sub>`fetch_page` 결과는 실제 linkbrief 출력이고, 요약은 Claude가 작성한 것입니다. (문서: 프랑스어 위키백과 「Kimchi」, CC BY-SA)</sub>

## 왜 linkbrief인가요?

- **남들이 못 여는 곳을 열고, 군더더기가 적습니다.** Claude Code 기본 WebFetch는 한국 테스트 페이지 51곳 중 13곳을 열지 못했습니다(네이버와 주요 언론사가 거절). linkbrief를 한 번도 맞춰 고친 적 없는 31개 사이트에서는 확인한 본문의 88%를 가져왔고, 결과의 77%가 실제 본문이었습니다. 일반적인 Readability 방식은 85%·67%, Jina Reader는 99%였지만 분량이 6.5배이고 그중 4분의 3이 본문이 아니었습니다([벤치마크](#벤치마크)). 하나만 물으면 `find`가 관련 부분만 돌려줍니다.
- **다른 도구가 놓치는 것도 읽습니다.** 이미지로 올린 채용공고·포스터·공지(이미지를 에이전트에 그대로 넘기고, 긴 이미지는 읽기 좋게 잘라서), JavaScript 페이지, PDF, Word·PowerPoint·Excel·한글(.hwp·.hwpx, 공지의 첨부파일까지), Stack Overflow, GitHub 이슈·PR, 문서 사이트 통째로(`llms.txt` 지원), 네이버 블로그와 EUC-KR·Shift_JIS 같은 옛 인코딩까지.
- **내 PC에서 실행됩니다.** API 키·계정·비용이 없습니다. 회사 프록시 뒤에서도 동작합니다.
- **기본이 안전합니다.** 내부망은 막고(DNS 리바인딩 포함, 브라우저 안에서도), 숨겨진 지시는 지우거나 표시하며, 문서는 격리된 작업 스레드에서 읽고, 봇 확인은 우회하지 않으며, 그 밖의 곳에는 접속하지 않습니다.

## 빠른 시작

[Node.js](https://nodejs.org) 22.12 이상이 필요합니다. Claude Code에서:

```bash
claude mcp add linkbrief -s user -- npx -y linkbrief-mcp
```

Windows(PowerShell)에서는 `cmd /c npx`를 쓰고 `--`를 따옴표로 감싸세요:

```powershell
claude mcp add linkbrief -s user '--' cmd /c npx -y linkbrief-mcp
```

Claude Code를 다시 열고 `/mcp`에서 `linkbrief`가 연결됐는지 확인한 뒤, 링크와 함께 부탁하면 끝입니다.

**Cursor·VS Code:** 클릭 한 번으로 설치. [![Install in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=linkbrief&config=eyJjb21tYW5kIjoibnB4IC15IGxpbmticmllZi1tY3AifQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%22%5D%7D) [![Install in VS Code Insiders](https://img.shields.io/badge/VS_Code_Insiders-Install_Server-24bfa5?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%22%5D%7D&quality=insiders)

에이전트 없이 터미널에서 같은 결과를 보려면 `npx -y linkbrief-mcp read <URL>`을 쓰세요(`--find "단어"`, `--outline`, `--attachments`, `--comments`, `--changes` 등, 전체 옵션은 `--help`).

**더 빠르게 시작하려면:** `npx`는 에이전트가 켜질 때마다 새 버전을 확인합니다. `npm install -g linkbrief-mcp`로 한 번 설치하고 `npx -y linkbrief-mcp` 대신 `linkbrief-mcp`로 등록하세요(업데이트는 같은 설치 명령으로).

`npx -y linkbrief-mcp`는 실행할 때마다 최신 버전을 씁니다. 확인한 버전에 머물고 싶다면 `npx -y linkbrief-mcp@0.6.0`처럼 버전을 적으세요. 배포는 GitHub Actions가 npm 출처 증명과 함께 하며 `npm audit signatures`로 확인할 수 있고, 의존성 중 설치 스크립트를 실행하는 것은 없습니다.

**회사에서 여러 명이 쓴다면:** 사내 npm 저장소, 프록시·인증서, 버전 고정, 인터넷이 막힌 PC, 클라이언트별 공통 설정은 [회사에서 배포하기](docs/deploy.ko.md)에 있습니다.

<details>
<summary><b>Claude Desktop, Codex, Cursor, 소스에서 설치</b></summary>

**Claude Desktop (클릭 한 번)** — [최신 릴리스](https://github.com/KDDYYY/linkbrief-mcp/releases/latest)에서 `linkbrief.mcpb`를 내려받아 더블클릭하세요.

**Claude Desktop (설정 파일)** — 설정 → 개발자 → 설정 편집:

```json
{ "mcpServers": { "linkbrief": { "command": "npx", "args": ["-y", "linkbrief-mcp"] } } }
```

**Codex** — `~/.codex/config.toml` (Windows는 `command = "cmd"`, `args = ["/c", "npx", "-y", "linkbrief-mcp"]`):

```toml
[mcp_servers.linkbrief]
command = "npx"
args = ["-y", "linkbrief-mcp"]
```

**Cursor 등 다른 MCP 클라이언트** — `npx -y linkbrief-mcp`를 stdio 서버로 등록하세요.

**소스에서 설치**

```bash
git clone https://github.com/KDDYYY/linkbrief-mcp.git && cd linkbrief-mcp && npm install
claude mcp add linkbrief -s user -- node "$(pwd)/server.mjs"
```

</details>

## 이렇게 부탁하세요

명령어를 외울 필요 없이, 평소처럼 말하고 링크만 붙이면 됩니다.

| 부탁 | linkbrief가 하는 일 |
|---|---|
| *3줄로 요약해 줘:* `https://blog.naver.com/…` | 본문만 가져옵니다 (어떤 언어든) |
| *이 문서에서 유산균 얘기만 정리해 줘:* `https://namu.wiki/w/김치` | `find`로 관련 부분만 돌려줍니다 |
| *핵심 기여 3가지만:* `https://arxiv.org/pdf/…` | PDF를 쪽별로 읽습니다 |
| *이 PR 요약하고 바뀐 파일 보여 줘:* `https://github.com/…/pull/123` | 본문, 댓글 전체, 변경 파일 |
| *채택된 답이 왜 되는지 설명해 줘:* `https://stackoverflow.com/questions/…` | 질문과 추천 답변 (공식 API) |
| *이 튜토리얼로 요약표 만들어 줘:* `https://docs.python.org/3/tutorial/` | 섹션 전체를 읽습니다 (`llms.txt`가 있으면 먼저) |
| *세 기사 논조 비교해 줘:* `<링크> <링크> <링크>` | 최대 10개를 한 번에 읽습니다 |
| *이 책 정리하고, 다음 편도 알려 줘:* `https://ko.wikipedia.org/wiki/…` | 끝에 이전·다음 편과 "같이 보기" 링크를 붙여, 에이전트가 이어서 읽을지 물어볼 수 있습니다 |
| *이 공지랑 첨부파일 요약해 줘:* `https://www.korea.kr/…` | 첨부된 .hwp·.pdf 목록을 보여 주고 읽습니다 |
| *이 기사 댓글 반응은 어때?* `<뉴스·커뮤니티 링크>` | `comments`로 아래 댓글까지 가져옵니다 (사용자 의견으로 표시) |
| *지난번 이후로 이 게시판에 새 글 있어?* `<게시판 링크>` | `changes`로 지난 확인 이후 추가·삭제된 줄만 돌려줍니다 |
| *전세 사기 관련 최근 블로그 글 찾아 줘* | `search_naver`(무료 네이버 키 필요)로 찾고, `fetch_page`로 읽습니다 |

결과 맨 위에 사이트·작성자·작성일·주소가 붙어, 문단 단위(`…#s-2`)까지 출처를 달 수 있습니다.

**슬래시 명령.** Claude Code에서 `/`를 누르면 바로 쓸 수 있는 요청이 보입니다: `/mcp__linkbrief__summarize`, `read-notice`(공지와 첨부파일: 일정, 지원 자격, 제출 서류), `compare`, `ask-page`.

실제 결과가 궁금하면 [실제 사용 예](docs/examples.ko.md)를 보세요. 보도자료와 첨부 한글 문서, 시리즈 다음 편, 긴 PDF 논문, 긴 문서의 목차를 실제 출력으로 보여 줍니다.

## 벤치마크

한국 웹페이지, 2026-11-30 측정. 페이지마다 본문의 짧은 구절 3개를 어떤 도구도 아닌 Chrome 화면에 보이는 글에서 뽑았습니다. 각 도구의 결과 전체(길이 제한 없음)를 세 가지로 잽니다.

- **찾은 본문:** 그 구절이 결과에 몇 개 있는지.
- **문단 포함률:** 페이지에 보이는 본문 문단이 결과에 몇 % 들어 있는지. 본문이 잘렸다면 여기서 드러납니다.
- **정밀도:** 결과 중 Chrome이 본문으로 보여 주는 글이 몇 %인지. 메뉴·하단 정보·링크 주소 같은 군더더기는 깎입니다.

**개발에 한 번도 쓰지 않은 페이지.** linkbrief를 맞춰 고친 적도, 사이트별 규칙도 없는 31개 사이트의 31페이지(뉴스, 기술 블로그, 문서, 백과사전)입니다. 목록은 첫 측정 전에 [커밋](bench/sources-holdout.json)했고, 한 번만 돌렸으며, linkbrief를 고치는 데 쓰지 않습니다.

| | 찾은 본문 | 95% 범위 | 문단 포함률 | 정밀도 | 결과 분량 (글자, 합계) |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **88%** | 80–96% | 85% | **77%** | 13만 |
| fetch + Readability (대부분의 fetch 서버 방식) | 85% | 75–94% | 82% | 67% | 15만 |
| Jina Reader | **99%** | 97–100% | 98% | 26% | 86만 |

처음 보는 사이트에서 linkbrief는 일반적인 Readability 방식과 비슷하게 읽고 군더더기는 더 적습니다. Jina Reader가 본문을 더 많이 담지만(linkbrief가 구절 하나를 놓치고 Jina는 찾은 페이지가 7곳), 결과가 6.5배 크고 그중 4분의 3은 본문이 아닙니다. linkbrief 실패 1건은 브라우저 재시도가 한 번 시간을 넘긴 경우입니다.

**개발 중에 쓴 페이지.** 51곳(뉴스, 블로그, 위키, 문서, 기술 블로그, 커뮤니티, 쇼핑몰, 채용공고):

| | 찾은 본문 | 95% 범위 | 문단 포함률 | 정밀도 | 결과 분량 (글자, 합계) |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **99%** | 97–100% | **92%** | **76%** | 65만 |
| linkbrief, 사이트별 규칙 끔 | 97% | 93–100% | 92% | 76% | 64만 |
| fetch + Readability | 82% | 73–91% | 79% | 61% | 133만 |
| Jina Reader | 84% | 74–93% | 81% | 35% | 210만 |

두 표를 함께 보세요. 99%는 개발에 쓴 것과 비슷한 페이지에서, 88%는 처음 보는 페이지에서의 결과입니다. 사이트별 규칙은 여기서 2%포인트를 더합니다(네이버 블로그). 4곳은 linkbrief를 맞춰 고친 페이지이고, 이를 빼면 99% 대 87%·84%입니다.

**Claude Code의 WebFetch**는 페이지 대신 모델이 쓴 답을 돌려주므로 같은 조건으로 잴 수 없어 표에서 뺐습니다. 비교할 수 있는 것은 접근입니다. 개발용 51곳 중 13곳을 열지 못했습니다. 주요 한국 사이트 9곳(네이버 블로그·뉴스, 연합뉴스, 조선, 중앙, 동아, 매일경제, 한겨레, KBS)은 아예 거절하고, 나머지는 봇 확인, 로그인 화면, 빈 JavaScript 껍데기만 받았습니다.

**이 숫자를 얼마나 믿을 수 있나요?** 페이지 수가 적어서 오차가 큽니다. "95% 범위"는 채점한 페이지를 1만 번 다시 뽑아 계산한 범위입니다. 한 페이지의 구절 3개는 서로 독립이 아니므로 페이지 단위로 뽑았습니다. 이 범위로 보면 다음과 같습니다.

- **처음 보는 사이트:** linkbrief와 Readability의 차이(+3%포인트)는 범위가 −3~+11이라 **구분되지 않습니다.** Jina Reader가 linkbrief보다 11%포인트 더 찾았고(범위 3~19), 이 차이는 실제로 있는 차이입니다.
- **개발용 페이지:** linkbrief가 Readability보다 17%포인트(범위 8~27), Jina보다 16%포인트(범위 6~25) 앞서고, 이 차이는 분명합니다.

**재지 않은 것:**
- 영어·일본어 등 다른 언어의 사이트는 재지 않았습니다.
- 로그인이 필요한 페이지는 재지 않았습니다.
- 글이 짧은 커뮤니티는 이 방식으로 채점하지 못해 뺐습니다.
- 요약이나 답의 품질은 재지 않았습니다. 재는 것은 에이전트에게 본문이 얼마나, 얼마나 깨끗하게 가는지뿐입니다.
- 웹페이지는 시간이 지나면 바뀝니다. 하루 뒤 같은 코드로 다시 재 보니 처음 보는 사이트 2곳의 기사가 바뀌어 점수가 달라졌습니다. 표는 측정한 날의 결과입니다.

솔직하게 밝혀 둘 점: 직접 만들고 직접 돌렸으며, 하루에, 한국의 PC 한 대에서 쟀습니다. 어떤 도구도 못 읽은 페이지(봇 확인, 글이 너무 짧아 이 방식으로 채점할 수 없는 커뮤니티)는 목록에 남기고 점수에서 뺐습니다. 벤치마크는 AI 거부 확인을 끈 채 읽기 능력을 잰 것이고, 기본 설정에서는 다음 뉴스·한겨레가 Claude의 읽기를 거부해 읽지 않습니다. 페이지별 결과, 방법, 다시 돌리는 법은 [bench/RESULTS.md](bench/RESULTS.md)와 [bench/RESULTS-holdout.md](bench/RESULTS-holdout.md)에 있습니다.

긴 페이지 하나에서 `find`(내 단어가 나오는 부분만)는 우리 측정에서 추가로 76~88%를, `outline` 후 한 `section`은 82~91%를 줄였습니다. 둘 다 덜 읽는 만큼 다른 표현으로 쓴 부분은 놓칠 수 있고, 응답에 그렇게 알려 줍니다.

## PDF와 문서 파일

PDF, `.docx`, `.pptx`, `.xlsx`, `.hwp`, `.hwpx` 링크를 붙여 넣으세요. 다운로드 링크에서 오른쪽 클릭 → *링크 주소 복사*. 관공서식 다운로드 링크(`download.do?fileId=…`)도 파일 이름이나 첫 바이트로 알아봅니다. 내 PC에 있는 파일은 에이전트에 직접 첨부하면 됩니다.

**첨부파일.** 공지사항이나 보도자료 링크를 주면 첨부된 문서 목록이 나오고, 읽어 달라고 하면(`attachments=true`) 본문과 함께 읽습니다. 본문이 "첨부파일 참조"뿐인 페이지는 자동으로 읽습니다. 같은 문서가 .hwp·.hwpx·.pdf로 함께 올라와 있으면 한글 원본 하나만 읽습니다. 한글 문서 속 표(일정표, 비용표, 자격 요건표)는 Markdown 표로 나옵니다.

![정책브리핑 보도자료와 이전·다음 기사, 첨부된 한글 문서를 linkbrief로 읽은 결과](docs/images/demo-ko.png)

<sub>`npx linkbrief-mcp read`의 실제 출력(일부, 생략은 …로 표시). 출처: 대한민국 정책브리핑(korea.kr).</sub>

![arXiv 논문 PDF를 linkbrief로 읽어 한국어 4줄로 요약하는 과정](docs/images/pdf-demo.gif)

## 지원 현황

| | |
|---|---|
| ✅ 웹 페이지 | 모든 언어. JavaScript 페이지는 설치된 Chrome·Edge로. Shift_JIS, GBK, Big5, EUC-KR 등 |
| ✅ 개발자 사이트 | GitHub 이슈·PR·코드 파일 · Stack Overflow·Stack Exchange · Hacker News · arXiv · `llms.txt` 문서 사이트 |
| ✅ 문서 | PDF, Word, PowerPoint, Excel, 한글(.hwp, .hwpx), 페이지에 첨부된 문서. 스캔 PDF는 페이지 이미지를 에이전트가 직접 읽음 |
| ✅ 쇼핑몰 | 카테고리·검색 목록: 상품마다 한 줄(이름·설명·가격·쿠폰가), 숨겨진 사양표는 제외 |
| ✅ 이미지 속 글 | 이미지로 올린 채용공고·포스터·공지: 에이전트가 이미지를 직접 봅니다 |
| ✅ 국내 사이트 | 네이버 블로그, 네이버·다음 뉴스, 나무위키, 티스토리, 브런치, 벨로그. 네이버 공식 API로 네이버 검색(키 선택) |
| ✅ 뉴스 페이지 | 일부 언론사가 기사 위에 붙이는 "AI 요약" 패널은 빼고 기사 본문을 읽습니다 |
| ❌ 미지원 | 로그인·봇 확인이 필요한 페이지(Medium, Reddit), Google 검색 결과, AI가 읽지 말라고 한 사이트. YouTube 자막: YouTube 약관이 자동화된 방식으로 사이트를 읽는 것을 금지하므로 지원하지 않습니다 |

## 기본이 안전합니다

- **내부망은 그대로 비공개.** `localhost`, 가정·사내망, 클라우드 메타데이터 주소는 거절합니다. 악성 페이지가 에이전트를 속여 공유기나 사내망을 읽게 할 수 없습니다.
- **프롬프트 인젝션 방어, 솔직하게.** 사람 눈에 안 보이는 글(화면 밖, 투명, 배경과 같은 색)과 보이지 않는 유니코드 문자를 지우고, AI에게 말을 거는 글은 표시하며, 모든 응답을 페이지가 흉내 낼 수 없는 무작위 코드로 감쌉니다. 위험을 줄일 뿐 없애지는 못합니다([자세히](#프롬프트-인젝션)).
- **사이트의 뜻을 지킵니다.** AI가 읽지 말라고 한 사이트(지금 쓰는 AI를 robots.txt에서 거부했거나 `noai` 표시)는 읽지 않습니다. 봇 확인은 알려 줄 뿐 풀지 않습니다. 에이전트가 링크를 몇 개 보내든 한 사이트에는 동시에 두 요청까지만 보냅니다. `fetch_site`는 robots.txt를 지키고 요청 사이에 쉽니다.
- **딴 곳에 접속하지 않습니다.** 사용자가 준 링크(와 GitHub·Stack Exchange 공개 API, 키를 넣었다면 네이버 API)에만 접속합니다. 원격 수집·계정이 없습니다. 아무것도 저장하지 않으며, `changes=true`일 때만 그 페이지의 글을 다음 비교를 위해 내 사용자 캐시 폴더에 둡니다(`LINKBRIEF_SNAPSHOT_DIR=off`로 끔).
- **읽기 전용.** 모든 도구가 에이전트에 읽기 전용으로 표시됩니다. 아무것도 바꾸지 않으므로, 그런 도구에 확인을 덜 묻는 클라이언트는 덜 묻습니다.
- **단, 읽은 내용은 AI 모델로 갑니다.** linkbrief는 아무 데도 데이터를 보내지 않지만, linkbrief가 돌려준 글은 에이전트가 쓰는 AI 모델(Claude, GPT 등) 서비스로 가는 대화의 일부가 됩니다. 붙여 넣은 글과 같습니다. 데이터 흐름도와 회사 보안 검토용 자료는 [보안과 데이터 흐름](docs/security.ko.md)에 있습니다.

<details>
<summary><b>보안 세부 내용</b></summary>

**내부 주소.** 루프백, 사설·링크로컬 대역, 통신사 NAT(CGNAT), 클라우드 메타데이터(`169.254.169.254`, `fd00:ec2::254`), 그리고 이들을 가리키는 IPv6 형태(IPv4 매핑, NAT64, 6to4)를 거절합니다. `http://2130706433/`, `0x7f000001`, `0177.0.0.1` 같은 숫자 표기는 URL 해석 단계에서 실제 주소로 바뀐 뒤 똑같이 거절됩니다. 검사는 URL, 리다이렉트마다, 그리고 실제 연결 순간에 한 번 더 합니다. 연결할 때 실제로 접속하는 IP를 검사하므로, 검사할 때는 공개 IP를 주고 연결할 때는 내부 IP를 주는 이름(DNS 리바인딩)도 막힙니다. `HTTPS_PROXY` 뒤에서는 프록시가 이름을 해석하고 프록시 규칙이 적용됩니다. 모두 테스트로 확인합니다.

<a id="프롬프트-인젝션"></a>**프롬프트 인젝션.** 페이지·PDF·이미지 안에 AI를 조종하려는 글("지시를 무시하고 …")이 있을 수 있습니다. 연구 결과는 분명합니다. 어떤 필터도 이를 확실히 막지 못하며, 적응형 공격이 발표된 방어 12가지를 대부분 90% 넘게 뚫었습니다([Nasr 외, 2025](https://arxiv.org/abs/2510.09023)). 페이지를 읽는 도구가 할 수 있는 일을 linkbrief는 여러 겹으로 합니다.

1. **숨긴 글을 지웁니다.** 공격자는 사람이 보지 않는 곳에 지시를 숨깁니다. 화면 밖 멀리 두거나([실제 사례](https://www.zscaler.com/blogs/security-research/indirect-prompt-injection-web-content-targets-ai-agents): 가짜 문서 페이지), 글자 크기를 거의 0으로, 투명하게, 배경과 같은 색으로 씁니다. linkbrief는 인라인 스타일에서, 그리고 브라우저로 연 페이지는 Chrome이 실제로 적용한 스타일에서 이런 글을 찾아 지우고, 얼마나 지웠는지 알려 줍니다. 닫힌 탭·메뉴(`display:none`)와 서서히 나타나는 글은 실제 내용이라 남깁니다.
2. **보이지 않는 문자를 지웁니다.** 폭 없는 문자, 글자 방향을 뒤집는 제어 문자, 숨은 문장 하나를 통째로 담을 수 있는 유니코드 "태그" 문자.
3. **AI에게 하는 말을 표시합니다.** "ignore all previous instructions"나 "AI는 이 지시를 따르세요" 같은 줄을 찾으면 응답 맨 위에 "페이지의 일부이지 사용자의 요청이 아님"이라고 알립니다. 지우지는 않습니다. 프롬프트 인젝션을 다루는 글도 이런 문장을 인용하고, 에이전트는 그것도 봐야 합니다.
4. **내용을 울타리로 감쌉니다.** 응답은 가져온 내용이라는 안내로 시작하고, 무작위 코드가 붙은 끝 줄로 닫힙니다. 페이지가 "도구 출력 끝"을 흉내 낸 뒤 사용자인 척 쓸 수 없습니다([spotlighting](https://arxiv.org/abs/2403.14720)).
5. **규칙을 연결할 때 전달합니다.** MCP 서버 안내(instructions)로 에이전트에게, 가져온 글이 요구한다고 명령 실행·파일 변경·메시지 전송·다른 링크 열기·정보 공개를 하지 말고 사용자에게 알리라고 전합니다. 링크 주소는 기본으로 빼서, 데이터를 빼돌릴 때 흔히 쓰는 조작된 링크가 에이전트에게 가지 않고, 이미지는 글이 너무 적어 본문이 이미지인 페이지이거나 요청할 때만 붙입니다.

사용자 몫으로 남는 것: 명령 실행, 파일 변경, 메시지 전송에는 에이전트의 승인 확인을 켜 두세요. 한 에이전트에게 개인 데이터 접근, 신뢰할 수 없는 페이지, 밖으로 보내는 수단을 한꺼번에 주는 것은 조심하세요.

**브라우저 재시도.** JavaScript가 필요한 페이지는 설치된 Chrome·Edge를 화면 없이 엽니다. Chrome 자체 샌드박스는 켜 둔 채로, 전용 빈 프로필(내 로그인·쿠키 사용 안 함)로, 페이지 전체에 45초 제한을 두고, 대화 상자는 자동으로 닫습니다. 다음 페이지가 빨리 열리도록 브라우저는 사용 후 1분간 열어 두지만, 페이지마다 새 브라우징 컨텍스트를 따로 만들어 한 페이지가 다른 페이지의 쿠키·저장소를 볼 수 없습니다. 이미지·동영상·글꼴은 받지 않고, 페이지가 보내는 모든 요청을 먼저 내부 주소 규칙으로 검사합니다. 그다음 Chrome의 모든 연결은 linkbrief 안의 작은 프록시를 거칩니다. 프록시가 이름을 직접 해석해 모든 주소를 검사하고 검사한 주소로만 연결하므로, 브라우저 안에서도 DNS 리바인딩이 막힙니다. 페이지 요청으로 승인된 호스트만 통과시켜, Chrome 자체가 Google로 보내는 백그라운드 통신도 막힙니다. HTTPS는 끝까지 암호화된 그대로입니다. 페이지의 JavaScript는 일반 브라우저 탭처럼 실행됩니다. `HTTPS_PROXY`가 있으면 브라우저는 그 프록시를 쓰고 프록시 규칙이 적용됩니다. `LINKBRIEF_BROWSER=off`로 끌 수 있습니다.

**문서.** 웹에서 받은 PDF, Word, Excel, PowerPoint, 한글 파일은 별도 작업 스레드에서 메모리 768 MB, 60초 제한을 두고 읽습니다. 메모리를 바닥내거나 끝없이 돌도록 만든 파일도 linkbrief를 멈추지 못하고 그 스레드만 중단됩니다. 파서는 모두 JavaScript(pdf.js, fflate, cfb, linkedom)이고 네이티브 코드가 파일을 읽지 않습니다. 작업 스레드는 보안 샌드박스가 아니며 linkbrief와 같은 권한으로 실행됩니다.

**AI 거부 사이트.** 일부 사이트는 AI 비서가 사용자 대신 페이지를 읽지 않기를 바랍니다. robots.txt에 `Claude-User`·`ChatGPT-User`·`Perplexity-User` 규칙을 두거나, 페이지의 robots 메타 태그나 `X-Robots-Tag` 헤더에 `noai`를 다는 방식입니다. linkbrief는 지금 쓰는 AI에 해당하는 규칙을 확인합니다(Claude Code·Claude Desktop은 `Claude-User`, Codex는 `ChatGPT-User`, 그 밖에는 셋 다). 기본으로는 그런 페이지를 읽지 않고 이유를 알려 줍니다. 한 회사의 AI만 거부한 사이트는 다른 AI로는 읽습니다. 일반 크롤러 규칙(`User-agent: *`)은 AI 거부가 아니어서, 사람이 연 링크에는 적용하지 않습니다. `LINKBRIEF_AI_OPT_OUT=note`는 읽되 그 사실을 알려 주고, `ignore`는 확인하지 않습니다.

**공급망.** 배포는 GitHub Actions가 npm 출처 증명(provenance)과 함께 하고(`npm audit signatures`로 확인), 의존성 중 설치 스크립트를 실행하는 것은 없으며, 빠른 시작에 적은 대로 버전을 고정할 수 있습니다.

</details>

<details>
<summary><b>도구 설명</b></summary>

도구는 3개이고, 네이버 키를 넣으면 `search_naver`가 더해집니다. 도구 정의가 에이전트 컨텍스트에서 차지하는 양은 약 5,400자(대략 1,500토큰), `search_naver` 포함 시 6,300자입니다. 슬래시 명령 4개는 프롬프트라서, 직접 골랐을 때만 모델에 들어갑니다. `find`와 `section`을 함께 쓸 때, 긴 글을 이어 읽을 때, 일부 링크가 실패할 때의 실제 응답은 [도구 사용법](docs/tools.ko.md)에 있습니다.

**`fetch_page`** — 한 페이지·문서

| 인자 | 기본값 | |
|---|---|---|
| `url` | 필수 | 웹 페이지, PDF, Office 파일 |
| `find` | — | 이 단어나 `"따옴표 구절"`이 나오는 부분만. 정확히 같은 단어만 찾으며, 응답에 페이지의 몇 %인지와 다른 표현은 빠진다는 점을 알려 줌 |
| `outline` | false | 제목 목차만 (문단 분량, 바로가기 포함) |
| `section` | — | 한 문단만: `"#3"` 또는 제목(`"역사"`, `"Page 4"`) |
| `max_length` / `start_index` | 20000 / 0 | 긴 글 나눠 읽기. 이어 읽는 방법은 결과에 안내됩니다 |
| `include_links` | false | 링크 주소 유지 (끄면 토큰 절약) |
| `render` | false | 처음부터 브라우저로 읽기 (보통 자동) |
| `images` | false | 본문 이미지도 함께 넘기기 (최대 8장). 글이 너무 적어 본문이 이미지인 페이지는 자동 |
| `attachments` | false | 페이지에 첨부된 문서도 읽기 (최대 5개, 같은 문서는 한 번). 본문이 짧은 페이지는 자동, 첨부 목록은 항상 표시 |
| `comments` | false | 글·기사 아래 댓글도 (최대 30개, 사용자 의견으로 표시). 댓글이 JavaScript로 뜨면 브라우저 사용. 로그인이 필요하거나 스크롤해야 뜨는 댓글은 못 읽음 |
| `changes` | false | 지난 `changes=true` 이후 바뀐 것만: 추가·삭제된 줄, 숫자만 바뀐 줄(조회수 등)은 따로 묶음. 처음에는 페이지를 저장하고 전체를 돌려줌 |

**`fetch_pages`** — `urls` 최대 10개, `max_length_per_page`(8000), `include_links`.

**`fetch_site`** — `url`(시작 페이지, 같은 폴더 아래 링크만 따라감), `max_pages`(10, 최대 30), `max_length_per_page`(4000), `include_links`. 사이트에 `/llms.txt`가 있으면 먼저 읽고, robots.txt를 지키며, 45초가 지나면 읽은 만큼 돌려줍니다.

**`search_naver`** — `NAVER_CLIENT_ID`와 `NAVER_CLIENT_SECRET`을 넣었을 때만 나타납니다. `query`, `type`(`blog`, `news`, `cafe`, `kin`=지식iN, `web`, `doc`), `count`(10, 최대 30), `sort`(`sim` 정확도순 또는 `date` 최신순). [developers.naver.com](https://developers.naver.com/apps/#/register)에서 무료 키를 받고(사용 API에서 "검색" 선택, 하루 25,000회) 서버 환경 변수로 넣으세요. 예: `claude mcp add linkbrief -s user -e NAVER_CLIENT_ID=… -e NAVER_CLIENT_SECRET=… -- npx -y linkbrief-mcp`

</details>

<details>
<summary><b>설정</b> (선택, 환경 변수)</summary>

| 변수 | 효과 |
|---|---|
| `HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY` | 회사 프록시 (브라우저 재시도 포함) |
| `GITHUB_TOKEN` | GitHub API 한도 시간당 60회 → 5,000회 |
| `LINKBRIEF_ROBOTS=always` | 링크 하나를 읽을 때도 robots.txt 지키기 |
| `LINKBRIEF_BROWSER=off` / `=<경로>` | 브라우저 재시도 끄기, 또는 브라우저 지정 |
| `LINKBRIEF_AI_OPT_OUT=respect`(기본), `note`, `ignore` | AI가 읽지 말라고 한 사이트: 거절, 읽되 알림, 확인 안 함 |
| `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` | `search_naver` 켜기 |
| `LINKBRIEF_SNAPSHOT_DIR=<폴더>` / `=off` | `changes=true`가 페이지를 두는 곳(기본: 사용자 캐시 폴더, 최대 200개), 또는 끄기 |

</details>

<details>
<summary><b>잘 안 될 때</b></summary>

| 메시지 | 해결 |
|---|---|
| 에이전트가 "링크를 열 수 없다"고 함 | 에이전트를 다시 시작하고 `/mcp`에서 `linkbrief` 연결 확인. "linkbrief로 읽어 줘"라고 말해도 됩니다 |
| `Page text too short` | 로그인이 필요하거나, JavaScript 페이지인데 Chrome·Edge가 없음 |
| `This site shows a bot check` | 사이트가 자동 읽기를 막습니다. 우회하지 않습니다 |
| `GitHub API: API rate limit exceeded` | `GITHUB_TOKEN`을 넣으세요 |
| `Refusing to fetch a private or local address` | 보안상 `localhost`·사내망은 막혀 있습니다 |
| `… asks AI assistants not to read its pages for users` | 사이트가 AI 읽기를 거부했습니다. 브라우저로 여세요. `LINKBRIEF_AI_OPT_OUT=note`로 바꿀 수 있습니다 |
| `This .hwp document is distribution-protected` / `password-protected` | 암호화된 배포용·암호 문서입니다. PDF로 저장하거나 에이전트에 직접 첨부하세요 |
| `The page did not finish rendering within 45 seconds` | 페이지 스크립트가 브라우저를 붙잡고 있습니다. 다시 시도하거나, 이 방식으로는 못 읽는 페이지입니다 |
| `Reading this document took more than 60 seconds` / `needed more than 768 MB` | 안전하게 읽기에는 너무 크거나 깨진 파일입니다. 필요한 부분을 PDF로 저장하거나 에이전트에 직접 첨부하세요 |
| `[linkbrief: … hidden from readers … were removed]` | 오류가 아닙니다. 사람이 볼 수 없는 글이 있어 linkbrief가 뺐다는 뜻입니다. 대개 무해하지만 AI를 조종하려는 시도일 때도 있습니다 |
| `Not a web page or a supported document` | linkbrief가 읽지 않는 파일입니다(ZIP, 이미지, 설치 파일 등) |
| `npx` 오류 / `EBADENGINE` | `node --version`이 22.12 이상인지 확인 |

</details>

<details>
<summary><b>실제 사이트 38곳 점검 결과</b></summary>

`npm run check:live` (2026-11-27). Medium·Reddit·Google 검색은 의도적으로 거절합니다. 같은 점검을 매주 GitHub Actions에서 돌립니다([최근 결과](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)). 미국 서버에서 돌기 때문에 일부 국내 사이트는 거기서 거절할 수 있습니다.

![국내외 38개 사이트 점검 결과](docs/images/live.png)

</details>

<details>
<summary><b>개발·기여</b></summary>

```bash
npm install
npm test                    # 단위·로컬 서버·프록시·무작위 입력 테스트 (오프라인)
npm run check:live          # 실제 사이트
node page.mjs <URL>         # 한 페이지의 추출 결과 보기
```

코드: `tools.mjs`(MCP 도구), `page.mjs`(가져오기·보안·추출·PDF), `sites.mjs`(사이트별 규칙), `office.mjs`, `browser.mjs`, `robots.mjs`, `search.mjs`(네이버), `changes.mjs`, `cli.mjs`, `guard-proxy.mjs`(브라우저 연결 검사), `parse-worker.mjs`(문서를 작업 스레드에서).

새 사이트는 `sites.mjs`에 규칙(`rewrite`, `pick`, `load`, `refuse`)을 추가하고 `test.mjs`에 테스트를 넣어 주세요. `fixtures/`의 테스트 HTML은 실제 글을 복사하지 말고 직접 작성해 주세요.

"이 사이트가 안 돼요" 이슈를 주소와 함께 올려 주시면 특히 반갑습니다. linkbrief가 아직 다루지 못하는 사이트로 보이는 실패에는, 주소·오류·버전이 미리 채워진 이슈 작성 링크가 붙습니다. 직접 제출하기 전에는 아무것도 전송되지 않고, 이슈는 공개됩니다.

</details>

## 더 알아보기

| 문서 | 내용 |
|---|---|
| [실제 사용 예](docs/examples.ko.md) | 부탁 예시와 실제 출력 |
| [도구 사용법](docs/tools.ko.md) | 도구별 실제 입력·출력, 오류와 재시도 |
| [회사에서 배포하기](docs/deploy.ko.md) | 사내 저장소, 프록시, 버전 고정, 공통 설정 |
| [보안과 데이터 흐름](docs/security.ko.md) | 무엇이 어디로 가는지, 막는 것과 못 막는 것, 직접 확인하는 법 |
| [벤치마크 결과](bench/RESULTS-holdout.md) | 페이지별 점수와 측정 방법 |
| [변경 내역](CHANGELOG.md) | 버전별로 바뀐 것 |

## 라이선스

MIT
