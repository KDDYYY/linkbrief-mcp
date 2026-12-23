# 회사에서 배포하기

**한국어** | [English](deploy.md)

여러 사람이 쓰는 환경에서 linkbrief를 깔고, 버전을 고정하고, 설정을 통일하는 방법입니다. 데이터가 어디로 흐르는지와 보안 검증 방법은 [보안과 데이터 흐름](security.ko.md)에 있습니다.

- [준비물](#준비물)
- [사내 npm 저장소와 프록시](#사내-npm-저장소와-프록시)
- [버전 고정과 업데이트](#버전-고정과-업데이트)
- [인터넷이 막힌 PC](#인터넷이-막힌-pc)
- [여러 클라이언트에서 같은 설정 쓰기](#여러-클라이언트에서-같은-설정-쓰기)
- [회사 정책에 맞게 끄고 켜기](#회사-정책에-맞게-끄고-켜기)
- [설치 확인](#설치-확인)

## 준비물

| 항목 | 요구 사항 |
|---|---|
| Node.js | 22.12 이상 (`node --version`). 22 LTS 또는 24를 권장합니다 |
| 운영체제 | Windows, macOS, Linux (GitHub Actions에서 세 OS와 Node 22·24로 매번 테스트) |
| Chrome 또는 Edge | 선택. JavaScript로 그리는 페이지에만 쓰며, 이미 설치된 것을 씁니다. 따로 내려받지 않습니다 |
| 관리자 권한 | 필요 없습니다 |

Node 버전을 사람마다 다르게 쓰는 팀이라면 [Volta](https://volta.sh)나 nvm으로 22 이상을 맞춰 두세요. Node가 너무 낮으면 npm이 `EBADENGINE` 경고를 냅니다.

## 사내 npm 저장소와 프록시

linkbrief는 일반 npm 패키지라서, npm 설정을 그대로 따릅니다.

**사내 저장소(Nexus, Artifactory, Verdaccio 등)**: 저장소가 npmjs.org를 프록시하거나 미러링한다면 설정만 바꾸면 됩니다.

```ini
# 사용자 폴더의 .npmrc (또는 npm config set registry …)
registry=https://npm.사내주소/repository/npm-group/
```

**설치할 때의 프록시**: npm이 패키지를 받을 때 쓰는 프록시입니다.

```ini
proxy=http://proxy.사내주소:8080
https-proxy=http://proxy.사내주소:8080
# 회사가 HTTPS를 검사(TLS 가로채기)한다면 회사 루트 인증서
cafile=C:\certs\company-root.pem
```

**실행할 때의 프록시**: 설치와 별개로, linkbrief가 페이지를 받을 때 쓰는 프록시입니다. MCP 설정의 `env`에 넣습니다. 브라우저 재시도도 같은 프록시를 씁니다.

| 변수 | 용도 |
|---|---|
| `HTTPS_PROXY`, `HTTP_PROXY` | 사내 프록시 주소 |
| `NO_PROXY` | 프록시를 거치지 않을 주소 (쉼표로 구분) |
| `NODE_EXTRA_CA_CERTS` | TLS를 가로채는 프록시의 루트 인증서 파일. Node가 이 인증서를 믿게 됩니다 |

프록시를 쓰면 이름 해석과 접속 허용은 프록시가 결정합니다. linkbrief의 내부망 차단(DNS 리바인딩 검사 포함)은 프록시가 없을 때의 직접 연결에 적용됩니다. 그래서 내부 주소 차단은 프록시 규칙에도 넣어 두는 것이 좋습니다.

## 버전 고정과 업데이트

`npx -y linkbrief-mcp`는 실행할 때마다 최신 버전을 씁니다. 회사에서는 **버전을 적어 두세요.**

```json
{ "command": "npx", "args": ["-y", "linkbrief-mcp@0.8.0"] }
```

개인 PC에서는 `npx -y linkbrief-mcp@0.8.0 setup`이 가장 간단합니다. 사용자 폴더의 `.linkbrief`에 그 버전을 설치하고 Claude Code와 Codex에 `node`로 등록합니다. 이미 있는 등록은 바꾸지 않습니다. 지우려면 `claude mcp remove linkbrief -s user`를 실행하고 `.linkbrief` 폴더를 삭제하세요.

직접 설치해 두고 등록해도 됩니다. 두 방법 모두 `npx`보다 빨리 시작하고, 실행할 때 인터넷 확인도 없습니다.

```bash
npm install -g linkbrief-mcp@0.8.0
# MCP 설정에는 "command": "linkbrief-mcp"
```

**의존성까지 고정하려면:**
- `npx`와 `npm install -g`는 linkbrief의 버전만 고정합니다. linkbrief가 쓰는 라이브러리(의존성)는 허용 범위 안의 최신 버전을 받습니다. 2026-12-01에 설치해 보니 148개 중 6개가 저장소의 잠금 파일보다 새 버전이었습니다.
- 모든 버전을 고정하려면 폴더에 설치하고, 그때 생기는 `package-lock.json`을 보관해 `npm ci`로 설치하세요.

```bash
mkdir linkbrief && cd linkbrief
npm init -y && npm install linkbrief-mcp@0.8.0   # package-lock.json이 생깁니다
# 다른 PC에는 이 폴더의 package.json과 package-lock.json을 복사한 뒤
npm ci                                           # 잠금 파일 그대로 설치
# MCP 설정: "command": "node", "args": ["<폴더>/node_modules/linkbrief-mcp/server.mjs"]
```

- 어느 방법이든 npm 레지스트리를 믿는 구조라는 점은 같습니다. 받은 배포물은 아래 `npm audit signatures`로 확인할 수 있습니다.

**버전 규칙** (1.0 이전):

| 바뀌는 숫자 | 뜻 | 예 |
|---|---|---|
| 끝자리 (0.7.**1**) | 버그 수정만. 그대로 올려도 됩니다 | 특정 사이트 추출 수정 |
| 가운데 (0.**8**.0) | 기능 추가, 응답 형식이 조금 바뀔 수 있음 | 0.7.0에서 응답 끝 줄 추가 |

다음은 지킵니다.
- 도구 이름과 기존 인자는 지우거나 뜻을 바꾸지 않습니다.
- 새 인자는 기본값이 기존 동작과 같습니다.
- 응답 형식이 바뀌면 [CHANGELOG](../CHANGELOG.md)에 적습니다.

응답을 기계적으로 파싱하는 도구를 만들었다면, 가운데 숫자가 바뀔 때 CHANGELOG를 확인하고 올리세요.

**배포물 검증**: 모든 릴리스는 GitHub Actions가 빌드하고 npm 출처 증명(provenance)과 함께 올립니다.

```bash
npm install linkbrief-mcp@0.8.0   # 빈 폴더에서
npm audit signatures              # 서명과 출처 증명 확인
```

의존성 중 설치 스크립트를 실행하는 것은 없습니다.

## 인터넷이 막힌 PC

- **Claude Desktop**
  - [릴리스](https://github.com/KDDYYY/linkbrief-mcp/releases)의 `linkbrief.mcpb`를 쓰면 됩니다.
  - 의존성이 모두 들어 있는 파일 하나라서, 복사해서 더블클릭하면 설치됩니다.
- **그 밖의 클라이언트**
  - 인터넷이 되는 PC에서 의존성까지 담아 묶은 뒤, 그 폴더를 옮깁니다.

```bash
mkdir linkbrief && cd linkbrief
npm init -y && npm install linkbrief-mcp@0.8.0
# 이 폴더 전체를 옮기고, MCP 설정에는
# "command": "node", "args": ["<폴더>/node_modules/linkbrief-mcp/server.mjs"]
```

물론 인터넷이 막힌 PC에서는 linkbrief도 사내망 밖 페이지를 읽지 못합니다. 이 경우는 프록시를 통해 허용된 사이트만 읽는 구성이 됩니다.

## 여러 클라이언트에서 같은 설정 쓰기

설정 내용은 클라이언트마다 같고, 넣는 파일만 다릅니다. 아래 블록 하나를 정해 두고 각 파일에 넣으세요.

```json
{
  "command": "npx",
  "args": ["-y", "linkbrief-mcp@0.8.0"],
  "env": { "HTTPS_PROXY": "http://proxy.사내주소:8080", "LINKBRIEF_BROWSER": "off" }
}
```

| 클라이언트 | 파일 | 감싸는 키 |
|---|---|---|
| Claude Code (팀 공유) | 저장소의 `.mcp.json` (`claude mcp add linkbrief -s project -- npx -y linkbrief-mcp@0.8.0`로 생성) | `"mcpServers": { "linkbrief": … }` |
| Claude Code (개인) | `claude mcp add linkbrief -s user -e KEY=값 -- npx -y linkbrief-mcp@0.8.0` | — |
| Claude Desktop | 설정 → 개발자 → 설정 편집 (`claude_desktop_config.json`) | `"mcpServers"` |
| Cursor | `.cursor/mcp.json` (프로젝트) 또는 `~/.cursor/mcp.json` | `"mcpServers"` |
| VS Code | `.vscode/mcp.json` | `"servers"` |
| Codex | `~/.codex/config.toml` | `[mcp_servers.linkbrief]` 아래 `command`, `args`, `env` |

- Windows에서 `npx`를 직접 실행하지 못하는 클라이언트는 `"command": "cmd"`, `"args": ["/c", "npx", "-y", "linkbrief-mcp@0.8.0"]`로 씁니다.
- Claude Code의 `.mcp.json`은 저장소에 커밋해 팀이 같은 버전과 같은 설정을 쓰게 할 수 있습니다. 처음 쓸 때 각자 한 번 승인합니다.

## 회사 정책에 맞게 끄고 켜기

모두 환경 변수이고, MCP 설정의 `env`에 넣습니다.

| 변수 | 효과 | 이럴 때 |
|---|---|---|
| `LINKBRIEF_BROWSER=off` | 브라우저 재시도를 끕니다. 페이지의 JavaScript가 전혀 실행되지 않습니다 | 외부 스크립트 실행을 허용하지 않는 환경 |
| `LINKBRIEF_SNAPSHOT_DIR=off` | `changes=true`의 저장 기능을 끕니다. 디스크에 아무것도 남지 않습니다 | 저장 금지 정책 |
| `LINKBRIEF_AI_OPT_OUT=respect` | AI가 읽지 말라고 한 사이트를 거절합니다 (기본값) | 그대로 두기를 권장 |
| `LINKBRIEF_ROBOTS=always` | 링크 하나를 읽을 때도 robots.txt를 지킵니다 | 더 보수적으로 |
| `GITHUB_TOKEN` | GitHub API 한도를 시간당 60회에서 5,000회로 | GitHub 링크를 많이 읽는 팀 |
| `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` | `search_naver`를 켭니다 | 네이버 검색이 필요할 때 |

## 설치 확인

```bash
npx -y linkbrief-mcp@0.8.0 read https://ko.wikipedia.org/wiki/김치 --max 1000
```

본문이 나오면 프록시·인증서·Node 설정이 모두 맞은 것입니다. 에이전트에서는 `/mcp`(Claude Code)로 `linkbrief`가 연결됐는지 확인합니다.

| 증상 | 원인과 해결 |
|---|---|
| 에이전트가 "링크를 열 수 없다"고 함 | 에이전트를 다시 시작하고 `/mcp`에서 `linkbrief` 연결 확인. "linkbrief로 읽어 줘"라고 말해도 됩니다 |
| `EBADENGINE`, 문법 오류 | Node가 22.12보다 낮습니다 |
| `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`, `self signed certificate` | 회사가 HTTPS를 가로챕니다. 설치는 `cafile`, 실행은 `NODE_EXTRA_CA_CERTS` |
| `Could not reach …: ETIMEDOUT` | 실행 프록시(`HTTPS_PROXY`)가 MCP 설정의 `env`에 없습니다 |
| `npx`가 오래 걸림 | 매번 버전을 확인하기 때문입니다. `npm install -g`로 설치해 두세요 |
