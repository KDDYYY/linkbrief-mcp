# Compared with other tools

[한국어](compare.ko.md) | **English**

Tools that read a link for an AI agent, compared from each one's own documentation, checked on 2026-12-01. What the documentation does not say is marked "not documented", not guessed. How much of the article each gets: [benchmark](benchmark.md).

| | linkbrief | Official fetch MCP | Jina Reader | Firecrawl | Claude Code WebFetch |
|---|---|---|---|---|---|
| Where pages are fetched | Your PC | Your PC | Jina's servers | Firecrawl's servers (self-hosting possible) | Your PC, after asking Anthropic whether the domain may be fetched¹ |
| Key / cost | None | None | 20 requests a minute without a key, more with a free key | Starts without a key; an account raises limits | Included in Claude Code |
| What the agent gets | Article Markdown | Article Markdown (5,000 characters by default) | Page Markdown (link and image addresses included) | Markdown, HTML, JSON and more | A small model's answer to the question¹ |
| Pages drawn by JavaScript | Automatic retry in your installed Chrome/Edge | Not documented | Browser by default | Yes | Not documented |
| PDF | Yes (scans as images) | Not documented | Yes | Yes | Not documented |
| Word / Excel / PowerPoint | Yes | Not documented | Not documented | DOCX, XLSX (Parse) | Not documented |
| Hangul .hwp / .hwpx | Yes (tables kept) | Not documented | Not documented | Not documented | Not documented |
| Documents attached to a page | Listed, read on request | Not documented | Not documented | Not documented | Not documented |
| Only part of a long document | `find`, `outline`, `section` | Paging with `start_index` | Not documented | Not documented | An answer to the question |
| Private network blocking | On by default, DNS rebinding and browser included | On by default (private, loopback, link-local) | Not applicable (fetched on their servers) | Not applicable (fetched on their servers) | Not documented |
| robots.txt | AI assistants' rules honoured; `fetch_site` honours all rules | Honoured when the tool fetches on its own | Not documented | Stated as honoured | Anthropic's domain check¹ |
| Company proxy | `HTTPS_PROXY` | `--proxy-url`, `HTTPS_PROXY` | Not applicable (`X-Proxy-Url` can be set) | Not applicable | Not documented |
| Runtime | Node.js 22.12+ | Python 3.11.5+ | None (web API) | None (web API), or self-hosted | Claude Code |

<sub>¹ From public analyses of how Claude Code works, not from Anthropic's documentation. Domains refused at that check give "Claude Code is unable to fetch from …"; in our benchmark, 9 major Korean sites were refused this way.</sub>

<a id="webfetch"></a>
## Korean pages WebFetch could not open (2026-11-30)

The 51 Korean development pages of the benchmark, opened with Claude Code's WebFetch. Anthropic can change WebFetch's behaviour at any time, so this list is as of that day.

| Result | Sites (pages) |
|---|---|
| Refused by WebFetch ("Claude Code is unable to fetch from …") | Naver Blog, Naver News, Yonhap (2), Hankyoreh, JoongAng, Dong-A, Chosun, KBS, Maeil Business: 9 sites, 10 pages |
| Blocked by the site with HTTP 403 | Namuwiki (2), WikiDocs: every tool was blocked, so these were not scored |
| Got only an empty app shell or a login page | One tech blog, two job sites |

Of the 51 scored pages, 13 could not be opened. linkbrief opens the 9 sites above because it fetches from your PC, but so do other tools that fetch from your PC, such as the official fetch MCP. Raw record: [bench/webfetch.json](../bench/webfetch.json).

## Which one to pick

- **You often read Korean sites, public notices or Hangul documents:** linkbrief. It is the only tool in the table that reads .hwp/.hwpx and attached documents.
- **Mostly English web, and a short answer is enough:** WebFetch, built into Claude Code: nothing to install, and an answer uses little context.
- **Getting every bit of the article matters most:** Jina Reader found about as much as linkbrief or a little more in our test (English 93% vs 90%, within the error range), but keeps link addresses, so its output is 2–6 times longer, and pages are fetched by Jina's servers.
- **Thousands of pages to collect:** a crawling service like Firecrawl. linkbrief reads pages a user picks, as they are needed; it is not a bulk collector.
- **Minimal install in a Python setup:** the official fetch MCP is a good choice: local, and it blocks private networks too. The "fetch + Readability" rows in our benchmark work the same way (Readability extraction).

## Sources

- Official fetch MCP: [modelcontextprotocol/servers – fetch README](https://github.com/modelcontextprotocol/servers/tree/main/src/fetch)
- Jina Reader: [jina.ai/reader](https://jina.ai/reader/)
- Firecrawl: [docs.firecrawl.dev](https://docs.firecrawl.dev/introduction)
- How Claude Code's WebFetch works: [Inside Claude Code's Web Tools](https://mikhail.io/2025/10/claude-code-web-tools/), [WebFetch preflight issue](https://cncsmonster.github.io/en/posts/claude-code-fix-webfetch-preflight/)
