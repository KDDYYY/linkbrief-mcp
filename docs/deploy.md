# Deploying in a company

[한국어](deploy.ko.md) | **English**

How to install linkbrief where many people use it, pin its version and keep one configuration. Where data goes and how to verify the security claims: [security and data flow](security.md).

- [Requirements](#requirements)
- [Internal npm registry and proxies](#internal-npm-registry-and-proxies)
- [Pinning and updating](#pinning-and-updating)
- [PCs without internet access](#pcs-without-internet-access)
- [One configuration for every client](#one-configuration-for-every-client)
- [Switches for company policy](#switches-for-company-policy)
- [Checking the install](#checking-the-install)

## Requirements

| | |
|---|---|
| Node.js | 22.12 or later (`node --version`); 22 LTS or 24 recommended |
| Operating system | Windows, macOS, Linux (tested on all three with Node 22 and 24 on every push) |
| Chrome or Edge | Optional. Used only for pages drawn by JavaScript; the installed one is used, nothing is downloaded |
| Admin rights | Not needed |

Teams with mixed Node versions can align them on 22+ with [Volta](https://volta.sh) or nvm. With an older Node, npm warns `EBADENGINE`.

## Internal npm registry and proxies

linkbrief is an ordinary npm package and follows your npm settings.

**Internal registry (Nexus, Artifactory, Verdaccio, …)**: if it proxies or mirrors npmjs.org, point npm at it.

```ini
# .npmrc in your user folder (or npm config set registry …)
registry=https://npm.your-company.example/repository/npm-group/
```

**Proxy for installing**: the proxy npm uses to download packages.

```ini
proxy=http://proxy.your-company.example:8080
https-proxy=http://proxy.your-company.example:8080
# if the company inspects HTTPS (TLS interception), its root certificate
cafile=C:\certs\company-root.pem
```

**Proxy for running**: separate from installing, the proxy linkbrief uses to fetch pages. Put it in the MCP configuration's `env`; the browser fallback uses it too.

| Variable | Use |
|---|---|
| `HTTPS_PROXY`, `HTTP_PROXY` | The company proxy |
| `NO_PROXY` | Addresses that bypass it (comma-separated) |
| `NODE_EXTRA_CA_CERTS` | Root certificate file of a TLS-intercepting proxy, so Node trusts it |

Behind a proxy, the proxy resolves names and decides what can be reached. linkbrief's private-network blocking (DNS rebinding check included) applies to direct connections, so block internal addresses in the proxy's rules as well.

## Pinning and updating

`npx -y linkbrief-mcp` runs the latest release each time. In a company, **write the version**:

```json
{ "command": "npx", "args": ["-y", "linkbrief-mcp@0.8.0"] }
```

On a personal PC, `npx -y linkbrief-mcp@0.8.0 setup` is simplest: it installs that version into `.linkbrief` in your user folder and registers it with Claude Code and Codex to start with `node`. It never changes an existing registration. To remove it, run `claude mcp remove linkbrief -s user` and delete the `.linkbrief` folder.

For a faster start with no version check at launch, install it once and register that command:

```bash
npm install -g linkbrief-mcp@0.8.0
# in the MCP configuration: "command": "linkbrief-mcp"
```

**Pinning the dependencies too:**
- `npx` and `npm install -g` pin linkbrief's own version only. The libraries it uses (its dependencies) are installed at the newest version their ranges allow. On 2026-12-01, 6 of 148 came out newer than the repository's lockfile.
- To pin every version, install into a folder, keep the `package-lock.json` that creates, and install with `npm ci`:

```bash
mkdir linkbrief && cd linkbrief
npm init -y && npm install linkbrief-mcp@0.8.0   # creates package-lock.json
# on other PCs, copy this folder's package.json and package-lock.json, then
npm ci                                           # installs exactly the lockfile
# MCP configuration: "command": "node", "args": ["<folder>/node_modules/linkbrief-mcp/server.mjs"]
```

- Either way, you trust the npm registry. Check what you received with `npm audit signatures` (below).

**Version rules** (before 1.0):

| Number that changes | Meaning | Example |
|---|---|---|
| Last (0.7.**1**) | Bug fixes only; safe to update | A site's extraction fixed |
| Middle (0.**8**.0) | New features; reply format may change a little | 0.7.0 added an end line to replies |

What stays stable:
- Tool names and existing arguments are not removed or changed in meaning.
- New arguments default to the old behaviour.
- Reply format changes are listed in the [CHANGELOG](../CHANGELOG.md).

If you parse replies mechanically, read the CHANGELOG before taking a middle-number update.

**Verifying releases**: every release is built by GitHub Actions and published with npm provenance.

```bash
npm install linkbrief-mcp@0.8.0   # in an empty folder
npm audit signatures              # checks signatures and provenance
```

No dependency runs install scripts.

## PCs without internet access

- **Claude Desktop**
  - Use `linkbrief.mcpb` from the [releases](https://github.com/KDDYYY/linkbrief-mcp/releases).
  - It is one file with every dependency inside: copy it over and double-click.
- **Other clients**
  - On a PC with internet access, install it with its dependencies into a folder, then move the folder.

```bash
mkdir linkbrief && cd linkbrief
npm init -y && npm install linkbrief-mcp@0.8.0
# move the whole folder; in the MCP configuration:
# "command": "node", "args": ["<folder>/node_modules/linkbrief-mcp/server.mjs"]
```

Of course, without internet access linkbrief cannot read pages outside the company network either; such setups read only the sites a proxy allows.

## One configuration for every client

The settings are the same for every client; only the file differs. Agree on one block and put it in each file.

```json
{
  "command": "npx",
  "args": ["-y", "linkbrief-mcp@0.8.0"],
  "env": { "HTTPS_PROXY": "http://proxy.your-company.example:8080", "LINKBRIEF_BROWSER": "off" }
}
```

| Client | File | Wrapping key |
|---|---|---|
| Claude Code (shared by a team) | `.mcp.json` in the repository (created by `claude mcp add linkbrief -s project -- npx -y linkbrief-mcp@0.8.0`) | `"mcpServers": { "linkbrief": … }` |
| Claude Code (personal) | `claude mcp add linkbrief -s user -e KEY=value -- npx -y linkbrief-mcp@0.8.0` | — |
| Claude Desktop | Settings → Developer → Edit Config (`claude_desktop_config.json`) | `"mcpServers"` |
| Cursor | `.cursor/mcp.json` (project) or `~/.cursor/mcp.json` | `"mcpServers"` |
| VS Code | `.vscode/mcp.json` | `"servers"` |
| Codex | `~/.codex/config.toml` | `command`, `args`, `env` under `[mcp_servers.linkbrief]` |

- Clients on Windows that cannot start `npx` directly use `"command": "cmd"`, `"args": ["/c", "npx", "-y", "linkbrief-mcp@0.8.0"]`.
- Claude Code's `.mcp.json` can be committed so the team shares one version and configuration; each person approves it once on first use.

## Switches for company policy

All are environment variables in the MCP configuration's `env`.

| Variable | Effect | When |
|---|---|---|
| `LINKBRIEF_BROWSER=off` | No browser fallback: no page JavaScript ever runs | External scripts may not run |
| `LINKBRIEF_SNAPSHOT_DIR=off` | No saving for `changes=true`: nothing is left on disk | Nothing may be stored |
| `LINKBRIEF_AI_OPT_OUT=respect` | Sites that ask AI assistants not to read them are refused (default) | Recommended as is |
| `LINKBRIEF_ROBOTS=always` | robots.txt is honoured for single links too | More conservative |
| `GITHUB_TOKEN` | GitHub API limit from 60 to 5,000 requests an hour | Teams reading many GitHub links |
| `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` | Turns on `search_naver` | Naver search needed |

## Checking the install

```bash
npx -y linkbrief-mcp@0.8.0 read https://en.wikipedia.org/wiki/Kimchi --max 1000
```

If article text comes out, proxy, certificates and Node are all set. In the agent, check that `linkbrief` is connected (`/mcp` in Claude Code).

| Symptom | Cause and fix |
|---|---|
| The agent says it can't open links | Restart the agent and check `/mcp` shows `linkbrief`; or say "read it with linkbrief" |
| `EBADENGINE`, syntax errors | Node is older than 22.12 |
| `UNABLE_TO_GET_ISSUER_CERT_LOCALLY`, `self signed certificate` | The company intercepts HTTPS: `cafile` for installing, `NODE_EXTRA_CA_CERTS` for running |
| `Could not reach …: ETIMEDOUT` | The running proxy (`HTTPS_PROXY`) is missing from the MCP configuration's `env` |
| `npx` is slow to start | It checks for a new version every time; install with `npm install -g` |
