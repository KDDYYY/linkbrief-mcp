# <img src="icon.png" width="40" align="top" alt=""> linkbrief-mcp

[한국어](README.md) | **English**

[![npm](https://img.shields.io/npm/v/linkbrief-mcp)](https://www.npmjs.com/package/linkbrief-mcp)
[![test](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml)
[![live check](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)
[![license](https://img.shields.io/npm/l/linkbrief-mcp)](LICENSE)

**An MCP server that lets AI agents read links: web pages, PDFs, Office files and Korean Hangul documents, from your own PC, for free.**

For Claude Code, Claude Desktop, Cursor, Codex and other MCP clients. Give it a link and your agent gets the article as Markdown, headed by title, source, author and date.

![Claude summarizing a French Wikipedia article in English with linkbrief](docs/images/usage-en.png)

## Why linkbrief

- **Documents and Korean sites.** Reads PDFs, Word, Excel, PowerPoint and Hangul .hwp/.hwpx, including the documents attached to a page, tables kept. Opens Naver and major Korean news sites that Claude Code's built-in WebFetch refused (9 in our test).
- **On your PC, free.** No API key, no account, no cost; pages are fetched by your own PC. linkbrief sends your data nowhere, but what it reads goes to your agent's AI model like anything else in the conversation ([data flow](docs/security.ko.md)).
- **Safe by default.** Private networks are blocked, instructions hidden in pages for AI agents (prompt injection) are removed or flagged (this lowers the risk, it cannot remove it), and documents are parsed in an isolated worker.

## Install

Needs [Node.js](https://nodejs.org) 22.12+. Write the version, so only a release you have checked runs:

```bash
claude mcp add linkbrief -s user -- npx -y linkbrief-mcp@0.7.0
```

On Windows (PowerShell):

```powershell
claude mcp add linkbrief -s user '--' cmd /c npx -y linkbrief-mcp@0.7.0
```

Reopen Claude Code and check `/mcp` shows `linkbrief`. [![Install in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=linkbrief&config=eyJjb21tYW5kIjoibnB4IC15IGxpbmticmllZi1tY3BAMC43LjAifQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%400.7.0%22%5D%7D)

Claude Desktop: double-click `linkbrief.mcpb` from the [latest release](https://github.com/KDDYYY/linkbrief-mcp/releases/latest). Other clients and company setups: [deployment guide](docs/deploy.ko.md) (Korean). To update, read the [changelog](CHANGELOG.md) and change the version.

## What you can ask

Talk to your agent as usual and include the link: *"Summarize this paper and list its contributions: https://arxiv.org/pdf/…"*.

It can also return only the passages about one thing (`find`), a long page's outline and one section (`outline`, `section`), several links at once, a docs site, a notice with its attachments, the next book in a series, the comments under an article, what changed since your last read, and Naver search results (free key). In Claude Code, `/` lists ready-made requests such as `/mcp__linkbrief__summarize`.

## How well does it read?

On 28 English and 30 Korean pages from sites it was never developed on, linkbrief found as much of the article text as Jina Reader (90% and 89% against 93% and 89%; the differences are within the error ranges), with output about the size of the usual Readability approach. It still misses about 10% of the text on unseen sites, and Readability with links removed gives the least noise. Method, all results and limits: [benchmark](docs/benchmark.ko.md) (Korean), [English results](bench/RESULTS-en.md). Features compared with the official fetch MCP, Jina Reader, Firecrawl and WebFetch: [comparison](docs/compare.ko.md).

## What it reads

A page the user asks for, read once, the way a browser that is not logged in shows it, plus official public APIs (GitHub, Stack Exchange, Hacker News, Naver Search). Not read: sites that ask AI assistants not to read them, pages behind a login or a bot check, and sites' internal APIs (so no YouTube transcripts).

## More

Guides are in Korean for now: [real examples](docs/examples.ko.md), [tools and their real output](docs/tools.ko.md), [benchmark](docs/benchmark.ko.md), [comparison](docs/compare.ko.md), [deployment](docs/deploy.ko.md), [security and data flow](docs/security.ko.md), [maintenance](docs/maintenance.ko.md). Report a site that doesn't work with an [issue](https://github.com/KDDYYY/linkbrief-mcp/issues/new?template=site-not-working.yml); security problems: [SECURITY.md](SECURITY.md).

## License

MIT
