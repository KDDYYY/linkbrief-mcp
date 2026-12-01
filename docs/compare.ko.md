# 다른 도구와 비교

**한국어** | [English](compare.md)

링크를 읽어 AI 에이전트에게 넘기는 도구들을 비교합니다. 각 도구의 공식 문서를 2026-12-01에 확인했습니다. 문서에 없는 것은 "문서에 없음"으로 적었고, 추측해서 채우지 않았습니다. 본문을 얼마나 잘 가져오는지의 숫자는 [벤치마크](../bench/RESULTS-holdout.md)에 있습니다.

| | linkbrief | 공식 fetch MCP | Jina Reader | Firecrawl | Claude Code WebFetch |
|---|---|---|---|---|---|
| 어디서 페이지를 받나 | 내 PC | 내 PC | Jina 서버 | Firecrawl 서버 (직접 설치도 가능) | 내 PC. 받기 전에 Anthropic에 그 도메인을 받아도 되는지 묻습니다¹ |
| 키·비용 | 없음 | 없음 | 키 없이 분당 20회, 무료 키로 더 많이 | 키 없이 시작 가능, 계정으로 한도 늘림 | Claude Code에 포함 |
| 에이전트가 받는 것 | 본문 Markdown | 본문 Markdown (기본 5,000자) | 페이지 Markdown (링크·이미지 주소 포함) | Markdown, HTML, JSON 등 | 작은 모델이 질문에 맞춰 쓴 답¹ |
| JavaScript로 그리는 페이지 | 설치된 Chrome·Edge로 자동 재시도 | 문서에 없음 | 기본으로 브라우저 사용 | 지원 | 문서에 없음 |
| PDF | 읽음 (스캔본은 이미지로) | 문서에 없음 | 읽음 | 읽음 | 문서에 없음 |
| Word·Excel·PowerPoint | 읽음 | 문서에 없음 | 문서에 없음 | DOCX·XLSX 읽음 (Parse) | 문서에 없음 |
| 한글 .hwp·.hwpx | 읽음 (표 포함) | 문서에 없음 | 문서에 없음 | 문서에 없음 | 문서에 없음 |
| 페이지에 첨부된 문서 | 목록, 요청하면 함께 읽음 | 문서에 없음 | 문서에 없음 | 문서에 없음 | 문서에 없음 |
| 긴 문서의 일부만 | `find`, `outline`, `section` | `start_index`로 나눠 읽기 | 문서에 없음 | 문서에 없음 | 질문에 맞춘 답 |
| 내부망 주소 차단 | 기본 차단, DNS 리바인딩·브라우저 포함 | 기본 차단 (사설·루프백·링크로컬) | 해당 없음 (서버에서 받음) | 해당 없음 (서버에서 받음) | 문서에 없음 |
| robots.txt | AI 비서 거부 규칙을 지킴, `fetch_site`는 전체 규칙 | 도구가 스스로 부를 때 지킴 | 문서에 없음 | 지킨다고 적혀 있음 | Anthropic의 도메인 확인¹ |
| 회사 프록시 | `HTTPS_PROXY` | `--proxy-url`, `HTTPS_PROXY` | 해당 없음 (`X-Proxy-Url`로 지정 가능) | 해당 없음 | 문서에 없음 |
| 실행 환경 | Node.js 22.12+ | Python 3.11.5+ | 없음 (웹 API) | 없음 (웹 API) 또는 직접 설치 | Claude Code |

<sub>¹ Anthropic 공식 문서가 아니라, Claude Code 동작을 분석한 공개 글에 따른 내용입니다. 이 확인에서 거절된 도메인은 "Claude Code is unable to fetch from …"이 됩니다. 우리 벤치마크에서는 주요 한국 사이트 9곳이 이렇게 거절됐습니다.</sub>

<a id="webfetch"></a>
## WebFetch가 열지 못한 국내 페이지 (2026-11-30)

벤치마크의 국내 개발용 페이지 51곳을 Claude Code의 WebFetch로 열어 본 결과입니다. WebFetch의 동작은 Anthropic이 수시로 바꿀 수 있으므로, 이 목록은 측정한 날 기준입니다.

| 결과 | 사이트 (페이지 수) |
|---|---|
| WebFetch가 거절 ("Claude Code is unable to fetch from …") | 네이버 블로그, 네이버 뉴스, 연합뉴스 (2), 한겨레, 중앙일보, 동아일보, 조선일보, KBS, 매일경제: 9개 사이트, 10페이지 |
| 사이트가 HTTP 403으로 막음 | 나무위키 (2), 위키독스: 다른 도구도 모두 막혀 점수에서 뺀 페이지 |
| 빈 앱 화면이나 로그인 화면만 받음 | 기술 블로그 1곳, 채용 사이트 2곳 |

점수를 매긴 51곳 기준으로 13곳을 열지 못했습니다. linkbrief는 내 PC에서 직접 받기 때문에 앞의 9개 사이트를 엽니다. 다만 공식 fetch MCP처럼 내 PC에서 받는 다른 도구도 마찬가지로 열 수 있습니다. 원본 기록은 [bench/webfetch.json](../bench/webfetch.json)에 있습니다.

## 어떤 도구를 고르면 되나

- **한국 사이트, 공공기관 공지, 한글 문서를 자주 읽는다면:** linkbrief가 맞습니다. .hwp·.hwpx와 첨부 문서를 읽는 도구는 표에서 linkbrief뿐입니다.
- **영어 웹 위주이고 짧은 답이면 충분하다면:** Claude Code에 들어 있는 WebFetch로 충분합니다. 따로 설치할 필요가 없고, 답만 받으므로 컨텍스트도 적게 씁니다.
- **본문을 빠짐없이 받는 것이 가장 중요하다면:** Jina Reader는 우리 측정에서 본문을 linkbrief와 비슷하거나 조금 더 담았습니다(영어 93% 대 90%, 차이는 오차 범위 안). 대신 링크 주소까지 담아 결과가 2~6배 길고, 페이지를 Jina 서버가 받습니다.
- **수천 페이지를 수집해야 한다면:** Firecrawl 같은 크롤링 서비스가 맞습니다. linkbrief는 사용자가 고른 페이지를 그때그때 읽는 도구이고, 대량 수집기가 아닙니다.
- **설치를 최소로, Python 환경이라면:** 공식 fetch MCP도 좋은 선택입니다. 로컬에서 돌고 내부망도 막습니다. 우리 벤치마크의 "fetch + Readability"가 같은 방식(Readability로 본문 추출)입니다.

## 출처

- 공식 fetch MCP: [modelcontextprotocol/servers – fetch README](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch)
- Jina Reader: [jina.ai/reader](https://jina.ai/reader/)
- Firecrawl: [docs.firecrawl.dev](https://docs.firecrawl.dev/introduction)
- Claude Code WebFetch 동작 분석: [Inside Claude Code's Web Tools](https://mikhail.io/2025/10/claude-code-web-tools/), [WebFetch 사전 확인 문제](https://cncsmonster.github.io/en/posts/claude-code-fix-webfetch-preflight/)
