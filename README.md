# <img src="icon.png" width="40" align="top" alt=""> linkbrief-mcp

**한국어** | [English](README.en.md)

[![npm](https://img.shields.io/npm/v/linkbrief-mcp)](https://www.npmjs.com/package/linkbrief-mcp)
[![test](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml)
[![live check](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)
[![license](https://img.shields.io/npm/l/linkbrief-mcp)](LICENSE)

**AI 에이전트가 링크를 읽게 해 주는 MCP 서버입니다. 네이버·언론사·정부 공지와 한글 문서까지, 내 PC에서 무료로 읽습니다.**

Claude Code, Claude Desktop, Cursor, Codex 등에서 씁니다. 링크를 주면 페이지에서 본문만 골라 Markdown으로 넘기고, 제목·출처·작성자·작성일을 붙입니다.

## 왜 linkbrief인가요?

- **국내 사이트와 한글 문서.**
  - 네이버 블로그·뉴스, 언론사, 정부 공지를 읽습니다. 첨부된 .hwp·.hwpx·PDF·Word·Excel 문서도 표째로 읽습니다.
  - Claude Code 기본 WebFetch는 주요 한국 사이트 9곳을 거절했지만, linkbrief는 엽니다.
- **내 PC에서, 무료로.**
  - API 키·계정·비용이 없습니다. 페이지는 내 PC가 직접 받습니다.
  - linkbrief는 아무 데도 데이터를 보내지 않습니다. 다만 읽은 내용은 에이전트가 쓰는 AI 모델로 갑니다([데이터 흐름](docs/security.ko.md)).
- **기본이 안전.**
  - 내부망 주소는 막습니다.
  - 페이지에 숨겨진 AI용 지시(프롬프트 인젝션)는 지우거나 표시합니다. 완전히 막지는 못합니다.
  - 문서 파일은 격리된 작업 스레드에서 읽습니다.

## 설치

[Node.js](https://nodejs.org) 22.12 이상이 필요합니다. 버전을 적어 두면 확인한 버전만 실행됩니다.

```bash
claude mcp add linkbrief -s user -- npx -y linkbrief-mcp@0.7.0
```

Windows(PowerShell)에서는:

```powershell
claude mcp add linkbrief -s user '--' cmd /c npx -y linkbrief-mcp@0.7.0
```

Claude Code를 다시 열고 `/mcp`에서 `linkbrief`가 연결됐는지 확인하면 끝입니다. [![Install in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=linkbrief&config=eyJjb21tYW5kIjoibnB4IC15IGxpbmticmllZi1tY3BAMC43LjAifQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%400.7.0%22%5D%7D)

- **Claude Desktop:** [릴리스](https://github.com/KDDYYY/linkbrief-mcp/releases/latest)의 `linkbrief.mcpb`를 더블클릭하면 설치됩니다.
- **다른 클라이언트, 회사 배포:** [회사에서 배포하기](docs/deploy.ko.md)를 보세요.
- **업데이트:** 새 버전이 나오면 [변경 내역](CHANGELOG.md)을 보고 숫자만 바꿔 다시 등록합니다.

## 이렇게 씁니다

평소처럼 말하고 링크를 붙이면 됩니다.

> 이 보도자료랑 첨부파일 요약해 줘. 일정이 언제야? `https://www.korea.kr/briefing/pressReleaseView.do?newsId=156769559`

```
# 국내 최초 농림위성 시대 개막, 3일 주기 한반도 전역 관측으로 과학농정 전환 시동
Source: 대한민국 정책브리핑 | Author: 농림축산식품부 | Published: 2026-07-05 | URL: https://www.korea.kr/…
…
=== Attachment 1 of 1: … (also offered as hwp, pdf) ===
| 보도시점 | 2026. 7. 5.(일) 16:00 7. 6.(월) 조간 | 배포 | 2026. 7. 2.(목) 09:00 |
| --- | --- | --- | --- |

- 농림위성(차세대중형위성 4호) 7.7.(화) 16시10분(한국시간) 발사 예정
…
```

<sub>실제 출력 일부. 출처: 농림축산식품부 보도자료(대한민국 정책브리핑), 공공누리 제1유형.</sub>

그 밖에 할 수 있는 것:
- **긴 문서:** 필요한 부분만 찾거나(`find`), 목차를 보고 한 부분만 읽습니다(`outline`, `section`).
- **여러 링크와 문서 사이트:** 여러 링크를 한 번에 읽고, 문서 사이트는 여러 페이지를 이어 읽습니다.
- **페이지 안의 것들:** 이미지로 된 공지, 시리즈의 다음 편, 글 아래 댓글까지 읽습니다.
- **그 밖에:** 지난번 이후 바뀐 내용 확인, 네이버 검색(무료 키 필요), 슬래시 명령을 지원합니다.

자세한 것은 [실제 사용 예](docs/examples.ko.md)와 [도구 사용법](docs/tools.ko.md)에 있습니다.

## 얼마나 잘 읽나요?

처음 보는 국내 사이트 30곳과 영어 사이트 28곳에서 쟀습니다.
- **본문:** Jina Reader만큼 가져옵니다(89%·90% 대 89%·93%, 차이는 오차 범위 안).
- **분량:** Readability 방식만큼입니다.
- **한계:** 처음 보는 사이트에서는 본문의 약 10%를 놓칩니다. 군더더기가 가장 적은 쪽은 링크를 지운 Readability 방식입니다.

방법과 전체 결과는 [벤치마크](docs/benchmark.ko.md)에 있습니다. 다른 도구와의 기능 비교는 [비교표](docs/compare.ko.md)에 있습니다.

## 어떤 페이지를 읽나요?

사용자가 요청한 페이지를, 로그인하지 않은 브라우저로 여는 것처럼 한 번 읽습니다.
- **쓰는 것:** 공식 공개 API만 씁니다(GitHub, Stack Exchange, Hacker News, 네이버 검색).
- **읽지 않는 것:** AI 거부 표시가 있는 사이트, 로그인·봇 확인 페이지, 사이트의 내부 API(YouTube 자막 포함)입니다.

자세히는 [보안과 데이터 흐름](docs/security.ko.md#어떤-사이트를-읽고-어떤-사이트를-거절하나)에 있습니다.

## 더 알아보기

| 문서 | 내용 |
|---|---|
| [실제 사용 예](docs/examples.ko.md) | 부탁 예시와 실제 출력 |
| [도구 사용법](docs/tools.ko.md) | 도구별 실제 입력·출력, 오류와 재시도 |
| [벤치마크](docs/benchmark.ko.md) | 측정 방법, 세 가지 세트의 결과, 한계 |
| [다른 도구와 비교](docs/compare.ko.md) | 공식 fetch MCP, Jina Reader, Firecrawl, WebFetch |
| [회사에서 배포하기](docs/deploy.ko.md) | 사내 저장소, 프록시, 버전 고정, 설정, 문제 해결 |
| [보안과 데이터 흐름](docs/security.ko.md) | 무엇이 어디로 가는지, 막는 것과 못 막는 것 |
| [유지보수](docs/maintenance.ko.md) | 사이트별 규칙, 깨지는 곳을 찾는 방법, 기여 |
| [변경 내역](CHANGELOG.md) | 버전별로 바뀐 것 |

"이 사이트가 안 돼요"는 [이슈](https://github.com/KDDYYY/linkbrief-mcp/issues/new?template=site-not-working.yml)로 알려 주세요. 보안 문제는 [SECURITY.md](SECURITY.md)를 보세요.

## 라이선스

MIT
