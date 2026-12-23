# <img src="icon.png" width="40" align="top" alt=""> linkbrief-mcp

[한국어](README.md) | **English**

[![npm](https://img.shields.io/npm/v/linkbrief-mcp)](https://www.npmjs.com/package/linkbrief-mcp)
[![test](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml)
[![live check](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)
[![license](https://img.shields.io/npm/l/linkbrief-mcp)](LICENSE)

**An MCP server that lets AI agents read links: web pages, PDFs, Office files and Korean Hangul documents, from your own PC, for free.**

For Claude Code, Claude Desktop, Cursor, Codex and other MCP clients. Give it a link and your agent gets the article as Markdown, headed by title, source, author and date.

![Claude summarizing a French Wikipedia article in English with linkbrief](docs/images/usage-en.png)

- **"Summarize this notice and its attachments":** web pages, Naver blogs and news, and attached PDF, Word, Excel, PowerPoint and Hangul .hwp/.hwpx files, tables kept. Google Docs, Sheets and Slides with a public link too.
- **"Find only the refund policy in this document":** long pages are read in part.
- **"Compare these five links":** several links, or a docs site, at once.
- **Free:** it runs on your PC. No API key, no account.

## Install

Needs [Node.js](https://nodejs.org) 22.12+. One line in a terminal, the same on Windows, macOS and Linux:

```bash
npx -y linkbrief-mcp@latest setup
```

It installs into `.linkbrief` in your user folder and registers itself with Claude Code and Codex if you have them. Reopen Claude Code and check `/mcp` shows `linkbrief`.

- **Claude Desktop:** double-click `linkbrief.mcpb` from the [latest release](https://github.com/KDDYYY/linkbrief-mcp/releases/latest).
- **Cursor, VS Code:** [![Install in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=linkbrief&config=eyJjb21tYW5kIjoibnB4IC15IGxpbmticmllZi1tY3BAMC44LjAifQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%400.8.0%22%5D%7D)
- **Other apps:** paste the settings `setup` prints at the end into the app's MCP settings.
- **Update:** run the same command again. Until then nothing changes by itself ([changelog](CHANGELOG.md)).
- **Registered with `npx` before?** Run `claude mcp remove linkbrief -s user`, then `setup`. It starts faster.
- **Companies, proxies, pinning:** [deployment guide](docs/deploy.md).

## What you can ask

Talk to your agent as usual and include the link: *"Summarize this paper and list its contributions: https://arxiv.org/pdf/…"*.

It can also return only the passages about one thing (`find`), a long page's outline and one section (`outline`, `section`), several links at once, a docs site, a notice with its attachments, the next book in a series, the comments under an article, what changed since your last read (the page's text is then kept in your cache folder), and Naver search results (free key). In Claude Code, `/` lists ready-made requests such as `/mcp__linkbrief__summarize`.

## How well does it read?

Extraction is on a par with Jina Reader's. The difference is that linkbrief runs on your PC, for free, and reads Hangul documents and attachments. It also opens the Naver and Korean news pages Claude Code's built-in WebFetch could not ([list, measured 2026-11-30](docs/compare.md#webfetch)).

Share of answer pieces taken from each article that are in the output, on sites never used in development (2026-12-01; 95% range in brackets). The other tools are measured with link addresses removed, linkbrief's own condition.

| | 30 Korean pages | 28 English pages |
|---|---:|---:|
| linkbrief | 89% (82–96) | 90% (81–98) |
| Jina Reader | 89% (79–98) | 93% (83–99) |
| Readability approach (official fetch MCP and others) | 82% (72–91) | 85% (73–94) |

- **Differences:** the ranges overlap, so most differences between the three cannot be told apart. On English pages Jina is 3 points higher.
- **What is missed:** linkbrief also misses about 10% of the article.
- **Output length:** about the same number of characters as the Readability approach, 10–60% shorter than Jina with links removed.

Method, all results and limits: [benchmark](docs/benchmark.md), [English results](bench/RESULTS-en.md). Features compared with the official fetch MCP, Jina Reader, Firecrawl and WebFetch: [comparison](docs/compare.md).

## What it reads

A page the user asks for, read once, the way a browser that is not logged in shows it, plus official public APIs (GitHub, Stack Exchange, Hacker News, Naver Search). Not read: sites that ask AI assistants not to read them, pages behind a login or a bot check, and sites' internal APIs (so no YouTube transcripts: a YouTube link gives the title, channel and description).

- **"Ask AI assistants not to read":** robots.txt rules blocking `Claude-User`, `ChatGPT-User` or `Perplexity-User`, and `noai` in the robots meta tag or `X-Robots-Tag` header. TDM reservation (TDMRep, `tdm-reservation`) is not recognized.
- **Safety:** private networks are blocked, and instructions hidden in pages for AI agents (prompt injection) are removed or flagged; this lowers the risk but cannot remove it. linkbrief sends your data nowhere, but what it reads goes to your agent's AI model ([data flow](docs/security.md)). The only thing kept on your PC is the text of a page you check for changes (at most 200 pages; can be turned off).
- **Copyright and terms:** what it reads belongs to its authors. linkbrief only reads the page you picked, when you pick it. Whether passing it to an AI and summarizing, sharing or republishing it fits each site's terms and copyright law is for you, or your company's legal team, to judge. Details: [security and data flow](docs/security.md#what-it-reads-and-what-it-refuses).

## More

Guides: [real examples](docs/examples.md), [tools and their real output](docs/tools.md), [benchmark](docs/benchmark.md), [comparison](docs/compare.md), [deployment](docs/deploy.md), [security and data flow](docs/security.md), [maintenance](docs/maintenance.md). Report a site that doesn't work with an [issue](https://github.com/KDDYYY/linkbrief-mcp/issues/new?template=site-not-working.yml); security problems: [SECURITY.md](SECURITY.md).

## License

MIT
