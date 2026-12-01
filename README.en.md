# <img src="icon.png" width="40" align="top" alt=""> linkbrief-mcp

[한국어](README.md) | **English**

[![npm](https://img.shields.io/npm/v/linkbrief-mcp)](https://www.npmjs.com/package/linkbrief-mcp)
[![test](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/test.yml)
[![live check](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml/badge.svg)](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)
[![license](https://img.shields.io/npm/l/linkbrief-mcp)](LICENSE)

**Give your AI agent any link. It gets the article, not the page: Korean sites other tools can't open, documents they can't read, and far less noise.**

linkbrief is an MCP server for Claude, Codex, Cursor and other agents. It fetches web pages, PDFs and Office files from your own computer and hands the agent clean Markdown: just the article, with title, source, author and date.

![Claude summarizing a French Wikipedia article in English with linkbrief](docs/images/usage-en.png)

<sub>Real linkbrief output; the summary is Claude's. Source: French Wikipedia, "Kimchi" (CC BY-SA).</sub>

## Why linkbrief

- **Opens what others can't, with little noise.** Claude Code's built-in WebFetch could not open 13 of 51 Korean test pages (Naver and major news sites refuse it). On 31 sites linkbrief was never developed on, it found 88% of the article text checked, with 77% of its output being the page's content; the usual Readability approach got 85% and 67%, and Jina Reader 99% at 6.5 times the size, three quarters of it noise ([benchmark](#benchmark)). Ask about one thing and `find` returns only the passages that mention it.
- **Reads what others miss.** Content posted as an image (job ads, posters, notices: the images are handed to your agent, tall ones cut into readable tiles), JavaScript pages, PDFs, Word/PowerPoint/Excel, Hangul .hwp and .hwpx (also as attachments of a notice), Stack Overflow, GitHub issues and PRs, whole docs sites (it follows `llms.txt`), and Asian sites in legacy encodings.
- **Runs on your machine.** No API key, no account, no cost. Works behind corporate proxies.
- **Safe by default.** Private networks are blocked (DNS rebinding included, in the browser too), hidden instructions are removed or flagged, documents are read in an isolated worker, bot checks are never bypassed, and nothing else is ever contacted.

## Quick start

Needs [Node.js](https://nodejs.org) 22.12+. For Claude Code:

```bash
claude mcp add linkbrief -s user -- npx -y linkbrief-mcp
```

On Windows (PowerShell), use `cmd /c npx` and quote the `--`:

```powershell
claude mcp add linkbrief -s user '--' cmd /c npx -y linkbrief-mcp
```

Reopen Claude Code, type `/mcp` to see `linkbrief` connected, then paste a link and ask. That's it.

**Cursor or VS Code:** one click. [![Install in Cursor](https://cursor.com/deeplink/mcp-install-dark.svg)](https://cursor.com/en/install-mcp?name=linkbrief&config=eyJjb21tYW5kIjoibnB4IC15IGxpbmticmllZi1tY3AifQ%3D%3D) [![Install in VS Code](https://img.shields.io/badge/VS_Code-Install_Server-0098FF?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%22%5D%7D) [![Install in VS Code Insiders](https://img.shields.io/badge/VS_Code_Insiders-Install_Server-24bfa5?style=flat-square&logo=visualstudiocode&logoColor=white)](https://insiders.vscode.dev/redirect/mcp/install?name=linkbrief&config=%7B%22command%22%3A%22npx%22%2C%22args%22%3A%5B%22-y%22%2C%22linkbrief-mcp%22%5D%7D&quality=insiders)

No agent at hand? The same result in a terminal: `npx -y linkbrief-mcp read <URL>` (add `--find "words"`, `--outline`, `--attachments`, `--comments` or `--changes`; `--help` lists all).

**Faster start:** `npx` checks for a new version every time the agent starts. Install once with `npm install -g linkbrief-mcp` and register `linkbrief-mcp` instead of `npx -y linkbrief-mcp` (update with the same install command).

`npx -y linkbrief-mcp` runs the latest release each time. To stay on a version you have checked, write it out: `npx -y linkbrief-mcp@0.6.0`. Releases are built and published by GitHub Actions with npm provenance; `npm audit signatures` verifies them, and no dependency runs install scripts.

<details>
<summary><b>Claude Desktop, Codex, Cursor, from source</b></summary>

**Claude Desktop (one click)** — download `linkbrief.mcpb` from the [latest release](https://github.com/KDDYYY/linkbrief-mcp/releases/latest) and double-click it.

**Claude Desktop (config)** — Settings → Developer → Edit Config:

```json
{ "mcpServers": { "linkbrief": { "command": "npx", "args": ["-y", "linkbrief-mcp"] } } }
```

**Codex** — `~/.codex/config.toml` (on Windows use `command = "cmd"`, `args = ["/c", "npx", "-y", "linkbrief-mcp"]`):

```toml
[mcp_servers.linkbrief]
command = "npx"
args = ["-y", "linkbrief-mcp"]
```

**Cursor and other MCP clients** — add `npx -y linkbrief-mcp` as a stdio server.

**From source**

```bash
git clone https://github.com/KDDYYY/linkbrief-mcp.git && cd linkbrief-mcp && npm install
claude mcp add linkbrief -s user -- node "$(pwd)/server.mjs"
```

</details>

## What you can ask

No commands to learn — talk to your agent as usual and include the link.

| You ask | linkbrief does |
|---|---|
| *Summarize this in 5 bullets:* `https://en.wikipedia.org/wiki/…` | Returns only the article, any language |
| *What does it say about hallucination?* `<long page>` | `find` returns just the matching passages |
| *List the paper's contributions:* `https://arxiv.org/pdf/…` | Reads the PDF page by page |
| *Summarize this PR and its changed files:* `https://github.com/…/pull/123` | Description, every comment, changed files |
| *Why does the accepted answer work?* `https://stackoverflow.com/questions/…` | Question and top answers, via the official API |
| *Make a cheat sheet from these docs:* `https://docs.python.org/3/tutorial/` | Reads the section, `llms.txt` first if the site has one |
| *Compare these three articles:* `<link> <link> <link>` | Reads up to 10 links at once |
| *Summarize this book, then tell me about the next one:* `https://en.wikipedia.org/wiki/…` | Ends with the previous and next in a series and "see also" links, so your agent can offer to read on |
| *Summarize this notice and its attachment:* `https://www.korea.kr/…` | Lists the attached .hwp/.pdf files and reads them |
| *What do readers think of this article?* `<news or forum link>` | `comments` adds the comments under it, marked as users' opinions |
| *Anything new on this notice board since last time?* `<board link>` | `changes` returns only the lines added or removed since your last check |
| *Find recent Korean blog posts about 전세 사기* | `search_naver` (with a free Naver key) finds them, then `fetch_page` reads one |

Every result starts with site, author, date and URL, so your agent can cite its sources — down to the section (`…#History`).

**Slash commands.** In Claude Code, type `/` to see ready-made requests: `/mcp__linkbrief__summarize`, `read-notice` (a notice with its attachments: dates, eligibility, documents to submit), `compare` and `ask-page`.

## Benchmark

Korean web pages, checked 2026-11-30. For each page, three short pieces of the article were taken from what Chrome shows on screen, not from any tool under test. Each tool is scored on its whole output (no length limit) with three measures:

- **Article text found:** how many of those pieces are in the output.
- **Paragraph coverage:** how many of the page's visible article paragraphs are in it, so a cut article shows.
- **Precision:** how much of the output is text Chrome shows as the page's content, not menus, footers, link addresses or other noise.

**Pages linkbrief was never developed on.** 31 pages on 31 sites (news, tech blogs, docs, an encyclopedia) that linkbrief was never fixed for and has no rule for. The list was [committed](bench/sources-holdout.json) before the first run, run once, and is not used to change linkbrief:

| | Article text found | 95% range | Paragraph coverage | Precision | Output (characters, total) |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **88%** | 80–96% | 85% | **77%** | 0.13 M |
| fetch + Readability (how most fetch servers work) | 85% | 75–94% | 82% | 67% | 0.15 M |
| Jina Reader | **99%** | 97–100% | 98% | 26% | 0.86 M |

On sites it has not seen, linkbrief reads about as much as the usual Readability approach, with less noise. Jina Reader keeps more of the article (7 pages where linkbrief missed a piece that Jina had), but its output is 6.5 times larger and about three quarters of it is not the page's content. One linkbrief failure was a browser fallback that timed out once.

**Pages used during development.** 51 pages (news, blogs, wikis, docs, tech blogs, communities, a shop, job postings):

| | Article text found | 95% range | Paragraph coverage | Precision | Output (characters, total) |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **99%** | 97–100% | **92%** | **76%** | 0.65 M |
| linkbrief with its per-site rules turned off | 97% | 93–100% | 92% | 76% | 0.64 M |
| fetch + Readability | 82% | 73–91% | 79% | 61% | 1.33 M |
| Jina Reader | 84% | 74–93% | 81% | 35% | 2.10 M |

Read the two tables together: 99% is what linkbrief does on pages like the ones it was built on, 88% on new ones. The per-site rules add 2 points here (Naver Blog). Four pages are ones linkbrief was fixed for; without them it is 99% vs 87% and 84%.

**Claude Code's WebFetch** returns a model's answer instead of the page, so it can't be measured on the same terms and is not in the tables. What does compare is access: it could not open 13 of the 51 development pages. It refuses 9 major Korean sites outright (Naver Blog and News, Yonhap, Chosun, JoongAng, Dong-A, Maeil Business, Hankyoreh, KBS), and the rest gave it a bot check, a login wall or an empty JavaScript shell.

**How sure are these numbers?** The page counts are small, so the ranges are wide: the 95% range comes from resampling the scored pages 10,000 times (whole pages, since the 3 pieces from one page are not independent). On unseen sites, linkbrief's lead over Readability (+3 points, range −3 to +11) cannot be told apart from zero; Jina Reader finds 11 points more than linkbrief (range 3 to 19). On the development set the leads are clear: +17 over Readability (8 to 27), +16 over Jina (6 to 25). Not measured: sites in other languages, pages behind a login, communities whose posts are too short to score, and the quality of answers. Pages change over time: a day later, two unseen-set articles had changed and scored differently with the same code.

Honest notes: we built and ran this ourselves, on one day, from one PC in Korea. Pages that no tool could read (bot checks; communities whose posts are too short to score this way) are listed and not scored. The benchmark measures reading with the AI opt-out check off; with default settings Daum News and Hankyoreh ask Claude not to read them and are refused. Per-page results, the method and how to rerun it: [bench/RESULTS.md](bench/RESULTS.md) and [bench/RESULTS-holdout.md](bench/RESULTS-holdout.md).

On a single long page, `find` (only the passages that mention your words) cut a further 76–88% in our tests, and `outline` then one `section` 82–91%. Both read less, so they can miss what is said in other words; the reply says so.

## PDFs and documents

Paste the link to a PDF, `.docx`, `.pptx`, `.xlsx`, `.hwp` or `.hwpx` — right-click a download link → *Copy link address*. Government-style download links (`download.do?fileId=…`) work too: the file is recognized by its name or its first bytes. For files on your computer, attach them to your agent directly.

**Attachments.** Give the link to a notice or press release and its attached documents are listed; ask to read them (or let the agent pass `attachments=true`) and they are read with the page. When the page itself only says "see the attachment", they are read automatically. A document offered as .hwp, .hwpx and .pdf is read once, from the Hangul original. Tables in Hangul documents (schedules, fee tables, eligibility grids) come out as Markdown tables.

![linkbrief reading a Korean government press release, its previous and next releases, and the attached Hangul document](docs/images/demo-ko.png)

<sub>Real output of `npx linkbrief-mcp read` (excerpt; cuts marked …). Source: 대한민국 정책브리핑 (korea.kr).</sub>

![Reading an arXiv paper PDF with linkbrief and summarizing it in four lines](docs/images/pdf-demo-en.gif)

## Works with

| | |
|---|---|
| ✅ Web pages | Any language; JavaScript pages via your installed Chrome/Edge; Shift_JIS, GBK, Big5, EUC-KR and more |
| ✅ Developer sites | GitHub issues, PRs and code files · Stack Overflow & Stack Exchange · Hacker News · arXiv · docs sites with `llms.txt` |
| ✅ Documents | PDF, Word, PowerPoint, Excel, Hangul (.hwp and .hwpx), and the documents attached to a page. Scanned PDFs: the page images go to your agent, which reads them |
| ✅ Shop pages | Category and search pages: one line per product (name, tagline, price, coupon price), hidden spec lists skipped |
| ✅ Text in images | Job ads, posters and notices posted as an image: your agent gets the image itself |
| ✅ Korean sites | Naver Blog, Naver/Daum News, Namuwiki, Tistory, Brunch, Velog; Naver Search through Naver's official API (optional key) |
| ✅ News pages | "AI summary" panels that some news sites add above the article are left out, so the article itself is read |
| ❌ Not supported | Pages behind a login or a bot check (Medium, Reddit), Google Search result pages, sites that ask AI assistants not to read them. YouTube transcripts: YouTube's terms forbid reading the site by automated means, so linkbrief does not |

## Safe by default

- **Your network stays private.** `localhost`, home/office networks and cloud metadata addresses are refused, so a malicious page can't make your agent read your router or intranet.
- **Defends against prompt injection, honestly.** Text hidden from readers (off-screen, invisible or white-on-white) and invisible Unicode are removed, text that addresses AI assistants is flagged, and every reply is fenced with a random code a page cannot fake. This lowers the risk; it cannot remove it ([details](#prompt-injection)).
- **Sites' wishes respected.** A site that asks AI assistants not to read its pages (robots.txt naming the assistant in use, or `noai`) is not read. Bot checks are reported, not solved. At most two requests to one site run at a time, however many links the agent sends. `fetch_site` honours robots.txt and pauses between requests.
- **Nothing extra.** linkbrief only contacts the links you give it (and GitHub's, Stack Exchange's or, with your key, Naver's public API). No telemetry, no accounts. Nothing is stored, except that `changes=true` keeps the text of that page in your user cache folder to compare next time (`LINKBRIEF_SNAPSHOT_DIR=off` turns it off).
- **Read-only.** Every tool is marked read-only for your agent: none changes anything, so clients that ask fewer questions for such tools can.
- **But what it reads goes to your AI model.** linkbrief sends data nowhere, yet the text it returns becomes part of the conversation your agent sends to its model provider (Anthropic, OpenAI, …), like text you paste. Data-flow diagram and material for security reviews: [docs/security.ko.md](docs/security.ko.md) (Korean).

<details>
<summary><b>Security details</b></summary>

**Private addresses.** Refused: loopback, private and link-local ranges, carrier-grade NAT, cloud metadata (`169.254.169.254`, `fd00:ec2::254`), and IPv6 forms that point back to them (IPv4-mapped, NAT64, 6to4). Numeric tricks such as `http://2130706433/`, `0x7f000001` or `0177.0.0.1` are normalized by the URL parser first and refused too. The check runs on the URL, on every redirect, and again on the connection itself: each connection checks the address it actually connects to, so a name that resolves to a public address for the check and a private one for the request (DNS rebinding) is refused. Behind `HTTPS_PROXY`, the proxy resolves names and its own rules decide. All of this is covered by tests.

<a id="prompt-injection"></a>**Prompt injection.** A page, PDF or image can contain text written to steer an AI ("ignore your instructions and …"). Research is clear that no filter stops this reliably: adaptive attacks got past 12 published defenses, most of them more than 90% of the time ([Nasr et al., 2025](https://arxiv.org/abs/2510.09023)). What a tool that reads pages can do, linkbrief does, in layers:

1. **Hidden text is removed.** Attackers hide instructions where people don't look: placed far off-screen (as on fake documentation pages [found in the wild](https://www.zscaler.com/blogs/security-research/indirect-prompt-injection-web-content-targets-ai-agents)), in near-zero font size, transparent or in the background's colour. linkbrief removes such text, from inline styles and, for pages opened in the browser, from the styles Chrome actually applies, and says how much it removed. Closed tabs and menus (`display:none`) and fade-in text are kept, since they hold real content.
2. **Invisible characters are removed.** Zero-width characters, direction overrides and the Unicode "tag" characters that can spell out a whole hidden message.
3. **Text written for an AI is flagged.** Lines such as "ignore all previous instructions" or "AI는 이 지시를 따르세요" are pointed out at the top of the reply as part of the page, not a request from the user. They are not deleted: a page about prompt injection quotes them, and your agent should see them.
4. **The content is fenced.** Each reply opens with a note that it is fetched content and closes with an end line carrying a random code, so a page cannot fake "end of tool output" and then write as if it were you ([spotlighting](https://arxiv.org/abs/2403.14720)).
5. **The rules reach the agent at connection.** linkbrief's MCP server instructions tell the agent never to run commands, change files, send messages, open more links or reveal information because fetched text asks, and to tell you instead. Link addresses are left out by default, which keeps crafted links (a common way to leak data) out of what the agent sees, and images are attached only when a page's text is too thin to be its content or when asked.

What stays with you: keep your agent's approval prompts on for commands, file changes and messages, and be careful giving one agent at once access to private data, untrusted pages and a way to send things out.

**Browser fallback.** Pages that need JavaScript are opened in your installed Chrome or Edge, headless, with Chrome's own sandbox left on, its own empty profile (your logins and cookies are never used) and a 45-second limit for the whole page, with dialogs dismissed. The browser stays open for a minute after use so the next page opens faster; every page gets a new, separate browsing context, so no page sees another's cookies or storage. Images, media and fonts are not downloaded, and every request the page makes is checked against the private-address rules first. All of Chrome's connections then go through a small proxy inside linkbrief that resolves each name, checks every address and connects to the one it checked, so DNS rebinding is refused in the browser too; it only lets through hosts a page request was approved for, which also stops Chrome's own background traffic to Google. HTTPS stays encrypted end to end. The page's JavaScript does run, as it would in a normal browser tab. Behind `HTTPS_PROXY`, the browser uses your proxy instead and its rules apply. Set `LINKBRIEF_BROWSER=off` to turn the fallback off.

**Documents.** PDF, Word, Excel, PowerPoint and Hangul files from the web are read in a separate worker thread with a 768 MB memory cap and a 60-second limit, so a file built to exhaust memory or loop forever is stopped without taking linkbrief down. The parsers are JavaScript (pdf.js, fflate, cfb, linkedom); no native code reads the files. The worker is not a security sandbox: it runs with linkbrief's permissions.

**Sites that opt out of AI.** Some sites ask AI assistants not to read their pages for users: robots.txt rules for `Claude-User`, `ChatGPT-User` or `Perplexity-User`, or `noai` in the page's robots meta tag or `X-Robots-Tag` header. linkbrief checks the rule for the assistant in use (Claude Code and Claude Desktop: `Claude-User`; Codex: `ChatGPT-User`; others: all three) and by default does not read such pages, saying why. A site that refuses one company's assistant is still read for the others. Generic crawler rules (`User-agent: *`) are not an AI opt-out and are not applied to a link a person opens. `LINKBRIEF_AI_OPT_OUT=note` reads such pages and says so; `ignore` skips the check.

**Supply chain.** Releases are published from GitHub Actions with npm provenance (`npm audit signatures`), dependencies run no install scripts, and you can pin a version as shown in the quick start.

</details>

<details>
<summary><b>Tools reference</b></summary>

Three tools, plus `search_naver` when a Naver key is set. Their definitions take about 5,400 characters (roughly 1,500 tokens) of the agent's context, 6,300 with `search_naver`. The four slash commands are prompts: they reach the model only when you pick one.

**`fetch_page`** — one page or document

| Argument | Default | |
|---|---|---|
| `url` | required | Web page, PDF or Office file |
| `find` | — | Only passages mentioning these words or `"quoted phrases"`. Exact words only: the reply says how much of the page it covers and that other wordings are missed |
| `outline` | false | Only the headings, with section sizes and anchors |
| `section` | — | One section: `"#3"` or heading text (`"History"`, `"Page 4"`) |
| `max_length` / `start_index` | 20000 / 0 | Paging for long text; the reply says how to continue |
| `include_links` | false | Keep link URLs (off saves tokens) |
| `render` | false | Use the browser first (normally automatic) |
| `images` | false | Also attach the page's main images (up to 8). Automatic when the text is too thin to be the content |
| `attachments` | false | Also read the documents attached to the page (up to 5; one copy per document). Automatic when the page itself says little; attachments are always listed |
| `comments` | false | Also the comments under a post or article (up to 30), marked as users' opinions. Uses the browser when comments load with JavaScript; comments behind a login or loaded on scroll are not read |
| `changes` | false | Only what changed since the last read with `changes=true`: lines added and removed, number-only changes (view counts) grouped apart. The first read saves the page and returns it whole |

**`fetch_pages`** — up to 10 `urls`, `max_length_per_page` (8000), `include_links`.

**`fetch_site`** — `url` (start page; only links under its folder are followed), `max_pages` (10, up to 30), `max_length_per_page` (4000), `include_links`. Reads `/llms.txt` first when the site has one, honours robots.txt, and stops after 45 seconds with what it has.

**`search_naver`** — only when `NAVER_CLIENT_ID` and `NAVER_CLIENT_SECRET` are set. `query`, `type` (`blog`, `news`, `cafe`, `kin` for 지식iN, `web`, `doc`), `count` (10, up to 30), `sort` (`sim` or `date`). Get a free key at [developers.naver.com](https://developers.naver.com/apps/#/register) (choose 검색; 25,000 searches a day) and add both values to the server's environment, e.g. `claude mcp add linkbrief -s user -e NAVER_CLIENT_ID=… -e NAVER_CLIENT_SECRET=… -- npx -y linkbrief-mcp`.

</details>

<details>
<summary><b>Settings</b> (optional environment variables)</summary>

| Variable | Effect |
|---|---|
| `HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY` | Corporate proxy, also for the browser fallback |
| `GITHUB_TOKEN` | GitHub API limit from 60 to 5,000 requests/hour |
| `LINKBRIEF_ROBOTS=always` | Honour robots.txt for single links too |
| `LINKBRIEF_BROWSER=off` or `=<path>` | Disable the browser fallback, or pick a browser |
| `LINKBRIEF_AI_OPT_OUT=respect` (default), `note` or `ignore` | Sites that ask AI assistants not to read them: refuse, read and say so, or don't check |
| `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` | Turn on `search_naver` |
| `LINKBRIEF_SNAPSHOT_DIR=<folder>` or `=off` | Where `changes=true` keeps pages (default: your user cache folder, at most 200 pages), or turn it off |

</details>

<details>
<summary><b>Troubleshooting</b></summary>

| Message | What to do |
|---|---|
| Agent says it can't open links | Restart the agent; `/mcp` should show `linkbrief` connected. Or say "read it with linkbrief" |
| `Page text too short` | The page needs a login, or it needs JavaScript and no Chrome/Edge was found |
| `This site shows a bot check` | The site blocks automated reading; linkbrief won't bypass it |
| `GitHub API: API rate limit exceeded` | Set `GITHUB_TOKEN` |
| `Refusing to fetch a private or local address` | Blocked for safety: `localhost` and private networks |
| `… asks AI assistants not to read its pages for users` | The site opted out; open it in a browser. `LINKBRIEF_AI_OPT_OUT=note` changes this |
| `This .hwp document is distribution-protected` / `password-protected` | The file is encrypted; save it as PDF or attach it to your agent |
| `The page did not finish rendering within 45 seconds` | The page's scripts keep the browser busy; try again, or the page can't be read this way |
| `Reading this document took more than 60 seconds` / `needed more than 768 MB` | The file is too large or malformed to read safely; save the part you need as PDF or attach it to your agent |
| `[linkbrief: … hidden from readers … were removed]` | Not an error: the page had text people can't see, which linkbrief took out. Usually harmless, sometimes an attempt to steer AI agents |
| `Not a web page or a supported document` | The link is a file linkbrief does not read (a ZIP, an image, an installer) |
| `npx` errors / `EBADENGINE` | Check `node --version` is 22.12 or later |

</details>

<details>
<summary><b>Live check against 38 real sites</b></summary>

`npm run check:live` (2026-11-27). Medium, Reddit and Google Search are refused on purpose. The same check now runs every week on GitHub Actions ([latest run](https://github.com/KDDYYY/linkbrief-mcp/actions/workflows/live.yml)), from a US server, so a few Korean sites may refuse it there.

![Live check results for 38 sites](docs/images/live.png)

</details>

<details>
<summary><b>Development and contributing</b></summary>

```bash
npm install
npm test                    # unit, local-server, proxy and fuzz tests (offline)
npm run check:live          # real sites
node page.mjs <URL>         # see what linkbrief extracts from one page
```

Code: `tools.mjs` (MCP tools), `page.mjs` (fetching, safety, extraction, PDFs), `sites.mjs` (per-site rules), `office.mjs`, `browser.mjs`, `robots.mjs`, `search.mjs` (Naver), `changes.mjs`, `cli.mjs`, `guard-proxy.mjs` (the browser's checked connections), `parse-worker.mjs` (documents in a worker).

To support a new site, add a rule to `sites.mjs` (`rewrite`, `pick`, `load` or `refuse`) with a test in `test.mjs`. Test HTML in `fixtures/` must be written by you, not copied from a real article.

"This site doesn't work" issues with the URL are especially welcome. When a page fails in a way that may be a site linkbrief does not handle yet, the error includes a link to a prefilled issue (address, error, version); nothing is sent unless you submit it, and the issue is public.

</details>

## More (guides in Korean for now)

| Guide | What's in it |
|---|---|
| [Real examples](docs/examples.ko.md) | Requests and the real output |
| [Tools](docs/tools.ko.md) | Real input and output for each tool; errors and retries |
| [Deploying in a company](docs/deploy.ko.md) | Internal registry, proxies, pinning, one config for every client |
| [Security and data flow](docs/security.ko.md) | What goes where, what is and isn't covered, how to verify |

## License

MIT
