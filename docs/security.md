# Security and data flow

[한국어](security.ko.md) | **English**

What a company security review needs: what goes where, what is blocked, what is not, and how to check it yourself.

## Three things to tell apart

"It runs on your PC" can mean three things, with different answers.

| Question | Answer |
|---|---|
| Does linkbrief send my data to any server? | **No.** No telemetry, no usage statistics, no accounts. linkbrief only contacts the places in the table below |
| Do linkbrief (and the browser) connect to outside websites? | **Yes.** Opening the pages you give it is its job; those sites see your IP address and the request |
| Does what it reads go to an AI company? | **To your agent's model, yes.** The text linkbrief returns becomes part of the conversation your agent sends to its model (Claude, GPT, …), like text you paste, under that AI service's data policy |

The third matters most in a company. **linkbrief does not, and cannot, stop content from reaching the AI service.** Whether internal or private pages may be read is decided by your contract and policy with that AI service. Note that linkbrief refuses private network addresses (intranet, internal wikis) by default, so it does not read internal pages in the first place.

## What it reads and what it refuses

One principle: **the page the user asks for, read once, the way a browser that is not logged in shows it.**

- **Read:** pages anyone can see in a browser without logging in, and their attached documents. Google files open to anyone with the link are fetched from the same address as the viewer's File > Download. Official public APIs too (GitHub, Stack Exchange, Hacker News, Naver Search with a key).
- **Refused:**
  - sites whose robots.txt or `noai` marking asks AI assistants not to read them (default);
  - pages behind a login, and bot checks, which are never bypassed;
  - pages that explicitly block automated access, such as Google Search results.
- **Not used:** a site's internal APIs, the addresses a page calls behind the scenes to draw itself. Since 0.7.0, Naver Cafe posts are not read through such an API; cafe links are opened like any page, and posts that need a login are not read.
- **YouTube transcripts:** not read, by the same principle. Transcripts are not in the page, the public YouTube Data API gives captions only to a video's owner, the only other way is an internal address, and the terms of service forbid automated access.
- **Terms of service:** they differ by site, and many portals restrict automated collection. linkbrief is not a collector: it reads one page the user picked, at that moment, sends at most two requests to a site at a time, and stores and accumulates nothing. Whether a particular site's terms forbid even that remains the user's judgment.
- **Copyright:** what linkbrief reads belongs to its authors. Whether passing it to an AI model and summarizing, sharing or republishing it fits copyright law and each site's terms is for the user, or a company's legal team, to judge. linkbrief puts the source (site, author, date, address) on every result to help credit it.
- **AI opt-out signals recognized:**
  - robots.txt rules blocking the assistant in use (`Claude-User`, `ChatGPT-User`, `Perplexity-User`);
  - `noai` in the page's `<meta name="robots">` or the `X-Robots-Tag` header.
  - **Not recognized:** TDM reservation (TDMRep's `tdm-reservation` header or `/.well-known/tdmrep.json`), other markings such as `noimageai`, and the wording of terms of use itself.

## Data flow

```mermaid
flowchart LR
  U([User]) -->|question and link| A[AI agent<br/>Claude Code, Cursor, …<br/>your PC]
  A <-->|conversation: questions, tool results| M[(AI model service<br/>Anthropic, OpenAI, …)]
  A <-->|stdio, inside your PC| L[linkbrief<br/>your PC]
  L -->|only the pages asked for| W[(Websites)]
  L -.->|JavaScript pages only| C[Chrome/Edge<br/>headless, empty profile]
  C -->|through the guard proxy| W
  L -->|only for those links| P[(Public APIs<br/>GitHub, Stack Exchange,<br/>Hacker News, Naver)]
  L -.->|only with changes=true| D[(Your cache folder)]
```

- **linkbrief ↔ agent**
  - Standard input/output (stdio) only.
  - No network port is opened, except the browser's guard proxy, which listens on `127.0.0.1` only and only while the browser is used.
- **Agent ↔ AI model**
  - Outside linkbrief; set by the agent and the AI service.
- **With a company proxy**
  - Every connection to websites and APIs goes through it.

## Where linkbrief connects

| Destination | When |
|---|---|
| The address given (up to 5 redirects) | Always |
| That site's `/robots.txt` | AI opt-out check (default), `fetch_site` |
| That site's `/llms.txt` | `fetch_site` |
| Same-site documents attached to the page | `attachments=true`, or when the page itself says little |
| Main images | When the content is an image, or `images=true` |
| `api.github.com`, `raw.githubusercontent.com` | GitHub links |
| `api.stackexchange.com` | Stack Overflow and other Stack Exchange links |
| `hacker-news.firebaseio.com` | Hacker News links |
| `openapi.naver.com` | `search_naver` (a tool that exists only with a key) |
| Scripts and data the page loads | Only when it is opened in the browser; images, media and fonts are not downloaded |

Nothing else: no update checks, no telemetry. Chrome's own background traffic to Google (updates, sync, safe browsing) is switched off, and the guard proxy only lets through hosts a page request asked for.

## What is stored

| What | Where | Removed when |
|---|---|---|
| Pages read (memory) | Inside the linkbrief process | After 10 minutes or beyond 30 pages; all when the process ends |
| Page text (only with `changes=true`) | `linkbrief/snapshots` in your cache folder (Windows: `%LOCALAPPDATA%`) | At most 200, oldest first; nothing with `LINKBRIEF_SNAPSHOT_DIR=off` |
| Browser profile | Temporary folder (`linkbrief-…`) | When the browser closes (a minute after use) |

Logs go only to standard error, which the agent receives; nothing is written to a log file. Cookies are used only while following one request's redirects, then dropped. Your browser's logins and cookies are never used.

## What it blocks

| Threat | How | Checked by |
|---|---|---|
| A malicious page makes the agent read your network (router, internal servers, cloud metadata) | Private, loopback, link-local, CGNAT and metadata addresses and their IPv6 forms are refused, on the URL, on every redirect, and at the moment of connection | `test.mjs`, `test-http.mjs` |
| DNS rebinding (one address when checked, another when connecting) | The address actually connected to is checked again; the browser goes through the guard proxy | `test.mjs` (proxy unit test) |
| Prompt injection | Hidden text and invisible characters removed, text addressed to AI flagged, random-code fence, MCP server instructions; [details below](#prompt-injection) | `test.mjs`, `test-http.mjs`, real-browser test |
| Documents built to exhaust memory (zip bombs, huge PDFs) | Download caps (web 5 MB, documents 30 MB), 60 MB decompression cap, documents parsed in a worker (768 MB, 60 s, two at a time) | `test.mjs`, `test-http.mjs`, fuzz test |
| Pages or documents that never finish | 20 s per request, 45 s in the browser, 60 s per document, 20 s to parse a web page. Pages are parsed in a worker too, so other requests are answered meanwhile | `test-http.mjs` |
| Data leaking between sites | A new browsing context per page (no shared cookies or storage) | `test.mjs` (real browser) |
| Supply chain (a swapped package) | Built on GitHub Actions and published with npm provenance; no dependency runs install scripts | `npm audit signatures` |
| Bypassing bot checks or logins | Never done; reported only | — |

## What it does not block

- **Content going to the AI service.** See "three things" above.
- **Prompt injection, fully.** Research has no reliable filter; linkbrief lowers the risk. Keep your agent's approval prompts on for commands, file changes and messages.
- **JavaScript in the browser.** JavaScript pages run their scripts in a real Chrome, with Chrome's sandbox on. Where that is not allowed, `LINKBRIEF_BROWSER=off`.
- **The document worker is not a sandbox.** A parser flaw beyond memory and time limits would run with linkbrief's permissions. The parsers are all JavaScript (pdf.js, fflate, cfb, linkedom); no native code reads the files.
- **DNS rebinding behind a company proxy.** With `HTTPS_PROXY` set, the check before the request (resolving the name and refusing private addresses) still runs, but the proxy resolves the name again to connect, so the connection-time check is missing. Closing that gap would mean bypassing the proxy or connecting by IP address, which breaks company proxies that filter by host name, so linkbrief doesn't. Block connections to private addresses in the proxy (most company proxies can).

## Details

**Private addresses.** Refused: loopback, private and link-local ranges, carrier-grade NAT, cloud metadata (`169.254.169.254`, `fd00:ec2::254`), and IPv6 forms that point back to them (IPv4-mapped, NAT64, 6to4). Numeric tricks such as `http://2130706433/`, `0x7f000001` or `0177.0.0.1` are normalized by the URL parser first and refused too. The check runs on the URL, on every redirect, and again on the connection itself: each connection checks the address it actually connects to, so a name that resolves to a public address for the check and a private one for the request (DNS rebinding) is refused. Behind `HTTPS_PROXY`, the proxy resolves names and its rules decide. All of this is covered by tests.

<a id="prompt-injection"></a>**Prompt injection.** A page, PDF or image can contain text written to steer an AI ("ignore your instructions and …"). Research is clear that no filter stops this reliably: adaptive attacks got past 12 published defenses, most of them more than 90% of the time ([Nasr et al., 2025](https://arxiv.org/abs/2510.09023)). What a tool that reads pages can do, linkbrief does, in layers:

1. **Hidden text is removed.** Attackers hide instructions where people don't look: placed far off-screen (as on fake documentation pages [found in the wild](https://www.zscaler.com/blogs/security-research/indirect-prompt-injection-web-content-targets-ai-agents)), in near-zero font size, transparent or in the background's colour. linkbrief removes such text, from inline styles and, for pages opened in the browser, from the styles Chrome actually applies, and says how much it removed. Closed tabs and menus (`display:none`) and fade-in text are kept, since they hold real content.
2. **Invisible characters are removed.** Zero-width characters, direction overrides and the Unicode "tag" characters that can spell out a whole hidden message.
3. **Text written for an AI is flagged.** Lines such as "ignore all previous instructions" or "AI는 이 지시를 따르세요" are pointed out at the top of the reply as part of the page, not a request from the user. They are not deleted: a page about prompt injection quotes them, and your agent should see them.
4. **The content is fenced.** Each reply opens with a note that it is fetched content and closes with an end line carrying a random code, so a page cannot fake "end of tool output" and then write as if it were you ([spotlighting](https://arxiv.org/abs/2403.14720)).
5. **The rules reach the agent at connection.** linkbrief's MCP server instructions tell the agent never to run commands, change files, send messages, open more links or reveal information because fetched text asks, and to tell you instead. Link addresses are left out by default, which keeps crafted links (a common way to leak data) out of what the agent sees, and images are attached only when a page's text is too thin to be its content or when asked.

What stays with you: keep your agent's approval prompts on for commands, file changes and messages, and be careful giving one agent at once access to private data, untrusted pages and a way to send things out.

**Browser fallback.** Pages that need JavaScript are opened in your installed Chrome or Edge, headless, with Chrome's own sandbox left on, its own empty profile (your logins and cookies are never used), a 45-second limit for the whole page, and dialogs dismissed. The browser stays open for a minute after use so the next page opens faster; every page gets a new, separate browsing context, so no page sees another's cookies or storage. Images, media and fonts are not downloaded, and every request the page makes is checked against the private-address rules first. All of Chrome's connections then go through a small proxy inside linkbrief that resolves each name, checks every address and connects to the one it checked, so DNS rebinding is refused in the browser too; it only lets through hosts a page request was approved for, which also stops Chrome's own background traffic to Google. HTTPS stays encrypted end to end. The page's JavaScript does run, as in a normal browser tab. Behind `HTTPS_PROXY`, the browser uses your proxy instead and its rules apply. `LINKBRIEF_BROWSER=off` turns the fallback off.

**Documents.** PDF, Word, Excel, PowerPoint and Hangul files from the web are read in a separate worker thread with a 768 MB memory cap and a 60-second limit, so a file built to exhaust memory or loop forever stops that thread, not linkbrief. The parsers are JavaScript (pdf.js, fflate, cfb, linkedom); no native code reads the files. The worker is not a security sandbox: it runs with linkbrief's permissions.

**Sites that opt out of AI.** Some sites ask AI assistants not to read their pages for users: robots.txt rules for `Claude-User`, `ChatGPT-User` or `Perplexity-User`, or `noai` in the page's robots meta tag or `X-Robots-Tag` header. linkbrief checks the rule for the assistant in use (Claude Code and Claude Desktop: `Claude-User`; Codex: `ChatGPT-User`; others: all three) and by default does not read such pages, saying why. A site that refuses one company's assistant is still read for the others. Generic crawler rules (`User-agent: *`) are not an AI opt-out and are not applied to a link a person opens. `LINKBRIEF_AI_OPT_OUT=note` reads such pages and says so; `ignore` skips the check.

**Supply chain.** Releases are published from GitHub Actions with npm provenance (`npm audit signatures`), dependencies run no install scripts, and the install instructions pin a version.

## Check it yourself

```bash
git clone https://github.com/KDDYYY/linkbrief-mcp.git && cd linkbrief-mcp
npm ci
npm test                      # offline: unit, local server, proxy and fuzz tests
node test-fuzz.mjs 7 12000    # 12,000 random inputs (what runs before a release)
npm run check:live            # about 40 real sites (needs internet)
```

- **Test size:** about 430 assertions, including tests in a real Chrome (skipped when there is none).
- **CI:** every push on Windows, macOS and Linux × Node 22 and 24; the real-site check weekly.
- **Code size:** the core is `page.mjs`, `browser.mjs`, `guard-proxy.mjs` and `tools.mjs`, about 1,700 lines together, a small surface to review.

## Reporting a security problem

Use GitHub's [private vulnerability reporting](https://github.com/KDDYYY/linkbrief-mcp/security/advisories/new) rather than a public issue.
