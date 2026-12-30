# Changelog

## 0.8.1 — 2026-12-30

### Security
- **A web page or Markdown file built to be slow to parse can no longer freeze linkbrief.** Thousands of nested tags, or a very long run of spaces, kept it busy for half a minute or more, with nothing else answered. Pages are now read in a worker thread, as documents already were, and stopped after 20 seconds. The first page of a session takes up to a second longer; the rest are as fast as before.
- **A Chrome that hangs no longer holds a request for three minutes.** Opening a tab and cutting tall images now have time limits too, and a hung browser is stopped and replaced instead of being used again.
- Lockfile: cross-spawn 7.1.2, hono 4.13.28.

## 0.8.0 — 2026-12-23

### Added
- **`npx -y linkbrief-mcp@latest setup`:** installs linkbrief once in `.linkbrief` in your user folder and registers it with Claude Code and Codex, the same command on every OS. It then starts with `node` instead of `npx`, which checks its install on every start (0.6 s instead of several seconds on the PC it was measured on). An existing registration is never changed.
- **Google Docs, Sheets and Slides** links that are open to everyone are read in full, through the same public download the viewer's File menu offers. Before, only menus came back. A file that is not public gets a message saying so.
- **YouTube links** give the title, channel, date and the uploader's description, and say that the video itself was not read. Before, only the site's legal footer came back.

### Fixed
- Pages wrapped in a `<form>` (ASP.NET sites, many Korean government boards) came back empty or without their tables.
- Boards and post lists could come back without the titles, or with one post only.
- Pages made of many short blocks could come back as only the site footer (menus, company details).
- Excel sheets no longer show empty columns to the right of the data.
- Pages whose content loads later (statutes, stock prices) came back as a few lines of menus. A result under 500 characters is now also tried in the browser, and used when it has at least twice the text.

## 0.7.0 — 2026-12-01

### Changed
- **One reading principle:** a page the user asks for, read once the way a logged-out browser shows it, plus official public APIs (GitHub, Stack Exchange, Hacker News, Naver Search). Naver Cafe is no longer read through the internal API its pages use (the same reason YouTube transcripts are not read); cafe links go through the normal path, and posts that need a login are not read.
- **Shorter README, install pinned to a version** (`npx -y linkbrief-mcp@0.7.0`, install buttons too). Details moved to guides: benchmark, comparison with other tools, maintenance, plus the earlier examples, tools, deployment and security guides.

### Security
- **Prompt injection, in layers:** text hidden from readers (far off-screen, near-zero font size, transparent, or the background's colour) is removed, from inline styles and, for pages opened in the browser, from the styles Chrome actually applies; closed tabs and fade-in text are kept. Zero-width, direction-override and Unicode tag characters are removed. Lines that address AI assistants or try to change their instructions (English and Korean) are flagged at the top of the reply, not deleted. Each reply now closes with an end line carrying a random code given in its first line, so a page cannot fake the end of the content. MCP server instructions tell the agent never to act on fetched text.
- **DNS rebinding closed in the browser:** Chrome connects through a proxy inside linkbrief that resolves and checks every address and connects to the one it checked. It only lets through hosts a page request was approved for, which also stops Chrome's own background traffic to Google (update, sync and safe-browsing calls are switched off too). Behind `HTTPS_PROXY`, that proxy is used instead, as before.
- **Documents in a worker:** PDF, Office and Hangul files are parsed in a worker thread with a 768 MB memory cap and a 60-second limit, two at a time; a file built to exhaust memory or loop forever stops that thread, not the server. This prevents hangs and overload; it is not a security sandbox.

### Fixed
- Cookies set for a whole site (`Domain=`) during redirects are sent back to its other hosts, so sites that sign the visitor in through a separate host (nature.com via idp.nature.com) no longer fail with "Too many redirects". Found on the English unseen benchmark set; disclosed in the benchmark guide.
- A page whose scripts keep the browser busy after loading no longer hangs the request: dialogs are dismissed, and the render has a 45-second limit overall.
- Short screen-reader labels and tooltips ("사이트 이동경로", "인쇄하기") are removed before the article is chosen, so pages too short for Readability (press releases that are mostly attachments) no longer show them; the banner every Korean government site carries is dropped too.
- Sphinx documentation headings lose their "¶" permalink sign.
- `find`: the share shown never passes 100% and is of the text searched (the section, with `section`); a passage with matches in several sections names each. Outline previews keep escaped characters (`HTTPS_PROXY`).

### Docs
- The Korean README is now `README.md` (English in `README.en.md`). Every guide is in Korean (`*.ko.md`) and English.
- Wording matched to what is true: the document worker prevents hangs and is not a security sandbox (no longer listed as a safety feature); a pinned version stops unannounced updates but does not pin dependencies (the deployment guide shows how to pin those with a lockfile and `npm ci`); the WebFetch comparison carries its date and site list; the benchmark summary is a small table with 95% ranges; the README names the AI opt-out signals recognized (and that TDM reservation is not), says copyright and terms are the user's to judge, and what is kept on disk.
- New guides in Korean: real examples (`docs/examples.ko.md`), tools with real input and output (`docs/tools.ko.md`), deploying in a company (`docs/deploy.ko.md`), security and data flow with a diagram (`docs/security.ko.md`); `SECURITY.md`.
- Benchmark results carry 95% ranges (bootstrap over pages).
- **Benchmark on equal terms:** Jina Reader and Readability are also measured with link addresses removed, linkbrief's default (link markup had split some facts and lowered their scores). New English set of pages linkbrief was never developed on. Result: linkbrief finds about as much of the text as Jina Reader, with output about the size of Readability's; Readability without links gives the least noise.- `npm run check:ko` reads the Korean benchmark pages, for a weekly check from a PC in Korea (GitHub's runners are abroad).

### Benchmark
- A second Korean set of pages on sites linkbrief was never developed on, listed and committed before the first run (`bench/sources-holdout.json`). New measures: paragraph coverage and precision. A column with linkbrief's per-site rules turned off. WebFetch is now compared on access only. Results as of 2026-12-01 are in `docs/benchmark.ko.md`.
- The README states the size of the tool definitions (about 5,400 characters for 3 tools) and that scoring uses each tool's whole output.

## 0.6.0 — 2026-11-30

### Added
- **Binary Hangul (.hwp, HWP 5.0):** read from its OLE container (`cfb` package): paragraphs in order, control codes skipped. Distribution-protected (배포용) and password-protected files are refused with that reason. Tested on real government press releases.
- **Attachments:** pages list the documents they link to (.hwp, .hwpx, .pdf, .docx, .xlsx, .pptx), with their addresses even when links are off. `attachments=true` reads up to 5 with the page, one copy when the same document is offered in several formats (the Hangul or Office original is preferred over the PDF). Read automatically when the page's own text is too short to be its content ("see the attachment").
- **Download links recognized:** a generic Content-Type (`application/x-download`, `octet-stream`) no longer hides a document. The name in Content-Disposition (percent-encoded, raw UTF-8 or raw EUC-KR) decides, else the first bytes (`%PDF`, Office/Hangul ZIP layouts, the HWP container); the file name becomes the title.

- **Related links:** pages end with the links worth reading next: previous and next in a series (infobox "Preceded by / Followed by", "이전/다음 작품", "전작/후속작", news "이전기사/다음기사", `rel=next`), and up to 5 "See also / 같이 보기 / 관련 문서" links. Script links (`href="javascript:;" onclick="goView('/news/…')"`) are followed to their address. The agent is told to offer reading one next.
- **Command line:** `npx linkbrief-mcp read <URL>` prints what fetch_page returns (`--find`, `--outline`, `--section`, `--attachments`, `--links`, `--max`, `--start`). It runs the real tool in-process, so the result is identical.
- **Report a site:** failures that may be a site linkbrief does not handle yet include a link to a prefilled GitHub issue (address, error, version; `.github/ISSUE_TEMPLATE/site-not-working.yml`). Nothing is sent unless the user submits it. Deliberate refusals, missing pages, server errors and protected files get no link.

- **Scanned PDFs:** a PDF with pages but no text layer no longer fails: the scan on each page goes to the agent as images (shrunk to the width the model reads, cut into even tiles, up to 8), with a note on how many pages were attached. No browser or canvas needed.
- **AI opt-out respected (default):** a page whose site asks the assistant in use not to read it for users (robots.txt naming `Claude-User`, `ChatGPT-User` or `Perplexity-User`; `noai` in the robots meta tag or `X-Robots-Tag`) is refused with the reason. The assistant comes from the MCP client's name (Claude, Codex, Perplexity; unknown clients: all three). Generic `*` crawler rules are not applied to a link a person opens. `LINKBRIEF_AI_OPT_OUT=note` reads and says so, `ignore` skips the check.
- **Install buttons:** one-click install for Cursor and VS Code in the README, and a Korean demo image made from real output.

- **Tables in Hangul documents:** .hwp and .hwpx tables (schedules, fee tables, eligibility grids) become Markdown tables, merged cells included; one-column layout boxes stay paragraphs. The .hwp and .hwpx copies of the same document give the same text.
- **Comments:** `comments=true` (CLI `--comments`) adds the comments under a post or article, rendered in the local browser when they load with JavaScript. Up to 30 / 4,000 characters, marked as users' opinions, deleted and blocked placeholders left out. Pages with comments mention them in one line.
- **Changes since last read:** `changes=true` (CLI `--changes`) returns only the lines added and removed since the last such read; lines where only numbers moved (view counts, times, prices) are grouped apart. The page text is kept in the user's cache folder only when asked (at most 200 pages; `LINKBRIEF_SNAPSHOT_DIR` to move it or `off`).
- **Naver search:** a `search_naver` tool for blogs, news, cafe posts, 지식iN, web and documents through Naver's official Open API, offered only when `NAVER_CLIENT_ID` and `NAVER_CLIENT_SECRET` are set.
- **Slash commands:** MCP prompts `summarize`, `read-notice`, `compare` and `ask-page` show up in clients such as Claude Code.
- **Read-only hints:** every tool has a title and is marked read-only, non-destructive and idempotent.
- **Weekly live check:** `.github/workflows/live.yml` reads the live-check sites every Monday, writes a table to the job summary and fails below 80%. Sites that opt out of AI are counted apart.

### Changed
- **Faster start:** the reading code loads on the first call, so the server answers the client's handshake in about 0.5 s instead of 1.5–1.8 s.
- **Faster JavaScript pages:** one headless browser is kept for a minute after use, with a new isolated browsing context for each page; pages after the first take about 1 s instead of 3.5–5 s.
- **Polite to sites:** at most two requests to one site at a time, however many links are sent at once.
- **News "AI summary" panels** placed above the article are dropped before the article is chosen, so the article is read instead of the summary.
- Compressed parts of .docx/.xlsx/.pptx/.hwpx/.hwp files are decompressed with a real 60 MB cap while streaming, so a file that lies about its sizes cannot use up memory.
- YouTube transcripts stay unsupported: YouTube's terms do not allow automated access to the service.

### Fixed
- A short page with attachments is no longer rejected as "page text too short".
- Page furniture inside the extracted area is dropped: navigation and breadcrumbs, share buttons, short screen-reader-only labels and tooltips, and list items left empty by icon-only buttons.
- Attachments are only the page's own site's documents outside references and footnotes (Wikipedia's cited PDFs are sources, not attachments).
- Pages read through site APIs (GitHub, Stack Exchange, Hacker News) return the same shape as other pages.

## 0.5.4 — 2026-11-30

### Security
- **DNS rebinding closed:** every direct connection checks the address it actually connects to, so a name that resolves to a public address for the URL check and to a private one for the request is refused (`EPRIVATE`). Behind a proxy, the proxy resolves names and its rules apply.
- **Prompt injection:** every reply now starts with a line marking it as fetched content to use, not instructions to follow; image notes say the same.

### Fixed
- App-shell pages (Nuxt, React) whose menu text made them look non-empty are now also opened in the browser when their `<noscript>` says JavaScript is needed; the version with more content is kept, and the plain one is used if the browser fails. Found by the benchmark (a tech blog came back as menu text only).

### Changed
- `find` replies say how much of the page the passages cover and that text using other words (synonyms, other spellings or languages) is not included, so the agent knows when to read more.

### Added
- `bench/`: a reproducible benchmark on 50 scored Korean web pages comparing linkbrief with the usual fetch-and-Readability approach, Jina Reader and Claude Code's WebFetch (run through Claude Code; it refuses 9 major Korean sites). Answer facts come from what Chrome shows on each page, not from any tool under test.

## 0.5.3 — 2026-11-27

### Added
- **Shop category and search pages:** the product grid is recognized as the content (each card is one big link, so the extractor used to pick a "recommended" block instead) and every card becomes one line: name · tagline · price · coupon price. A card that is one link keeps it with `include_links`. Long list items (listicles, steps) are left as they are.

### Fixed
- Elements marked hidden (`hidden` attribute, `displaynone` class) are dropped: shop cards carried long hidden spec lists (model, maker, A/S contact) that outweighed the real content. Inline `display:none` is kept, since news front pages hide real headlines that way in tab panels.

## 0.5.2 — 2026-11-27

### Added
- Job postings opened from list or home-page links (which load the posting by AJAX) are read in full: key facts, description and positions table.

### Fixed
- A layout table holding a data table is no longer flattened into one huge cell and then printed again (job postings, wiki navigation boxes).
- Blocks and line breaks inside a table cell are separated by a space instead of gluing words together.

## 0.5.1 — 2026-11-27

- Releases are published by CI from a version tag (npm with provenance, GitHub release with the .mcpb, MCP Registry). No code changes.

## 0.5.0 — 2026-11-27

### Added
- **Text in images:** when a page's text is too thin to be its content (a job ad or poster posted as an image), `fetch_page` attaches the page's main images as MCP image content so the agent reads them directly. `images=true` attaches them on any page. Images go through the same private-address guard, with the page as Referer; tall images are cut into overlapping tiles with the local Chrome/Edge so small text stays readable (the model shrinks images to about 1,568 px). `fetch_pages` points to `fetch_page` for such pages.
- **Job postings:** descriptions in an inline frame are read, with the posting's summary (career, education, pay, deadline).
- Inline frames (`iframe srcdoc`) are read as part of the page; empty image-map links keep their label ("지원하기").

### Fixed
- Pages where Readability kept one block of a sectioned page (a job posting: 1k of 3.8k characters) now use `<main>`.

## 0.4.2 — 2026-11-27

- Icon: sent in the MCP server info (as a data URI, nothing fetched), in the Claude Desktop extension and in the MCP Registry entry.
- README: the Windows install command quotes `--` so PowerShell passes it through.

## 0.4.1 — 2026-11-27

- README rewritten: shorter, with reference sections folded away. No code changes.

## 0.4.0 — 2026-11-27

### Added
- **`find`:** `fetch_page` returns only the passages that mention given words or "quoted phrases", with one block of context and the headings they sit under; combine with `section`. 76–88% less than the whole page on long documents. Long lists are matched line by line.
- **llms.txt:** `fetch_site` reads a site's `/llms.txt` index first and the pages it lists next; `text/markdown` responses (`.md` docs) are read as Markdown.
- **Corporate proxies:** `HTTPS_PROXY` / `HTTP_PROXY` with `NO_PROXY`, for plain requests and the browser fallback. Behind a proxy, names the PC cannot resolve are left to the proxy unless they look internal.
- **Citable section links:** outline lists each section's HTML anchor and `section` replies include `Section link: page#anchor`.

### Fixed
- Excel dates and times are shown as ISO dates instead of serial numbers (built-in and custom formats, 1904 date system).
- A 1-character page window on an emoji no longer stalls paging (found by fuzzing).

### Tests
- `test-proxy.mjs` against a local CONNECT proxy; llms.txt, Markdown docs, `find` and anchors in the local-server and fuzz tests. 12,000 fuzz rounds; line coverage 96.7%.

## 0.3.0 — 2026-11-27

### Added
- **Developer sites through their public APIs:** GitHub issues and pull requests (description, every comment, changed files), GitHub code files (raw), Stack Overflow and other Stack Exchange questions (question plus the top 10 answers — these pages were blocked by a bot check before), Hacker News threads (comment tree), arXiv abstract pages (open the paper). `GITHUB_TOKEN` raises GitHub's limit.
- **`fetch_site`:** reads up to 30 pages under one folder of a docs site or blog, breadth-first, honouring robots.txt and pausing between requests.
- **Office documents from links:** Word (.docx), PowerPoint (.pptx), Excel (.xlsx) and Hangul (.hwpx). Old binary .hwp is reported as unsupported.
- **robots.txt:** always honoured by `fetch_site`; optional for single links with `LINKBRIEF_ROBOTS=always`.
- **Claude Desktop extension:** `npm run build:mcpb` builds `linkbrief.mcpb` for one-click install, with an optional GitHub token setting.
- **MCP Registry metadata:** `server.json` and `mcpName` (`io.github.KDDYYY/linkbrief-mcp`).

### Fixed (found in a systematic review: coverage, line-by-line reading, attack and random-input tests)
- NAT64 (`64:ff9b::/96`, `64:ff9b:1::/48`) and 6to4 (`2002::/16`) IPv6 addresses that wrap a private IPv4 address are now refused.
- Paging no longer splits emoji or other surrogate pairs.
- `~~~` code fences no longer produce fake headings in outlines.
- A blank `section` no longer returns the first section; headings made only of markup are listed as `(untitled)`.
- Titles or authors containing line breaks no longer break outline/section headers.
- GitHub PR sub-pages (`/files`, `/commits`, `/checks`) use the API.
- Excel sheets are capped at 50 columns.
- `fetch_site` stops after 45 seconds with what it has, and no longer counts robots.txt-blocked pages as "not read".
- Download timeouts give a clear message instead of "aborted".
- Hacker News comments are fetched 20 at a time.

### Tests
- `test-http.mjs`: the full fetch path (redirects, cookies, size limits, zip bombs, encodings, file types, errors, cache, robots.txt, crawling) and all MCP tools against a local server.
- `test-fuzz.mjs`: seeded random HTML, Markdown, robots.txt and Office input; paging must be lossless.
- 22 SSRF bypass spellings. Line coverage 89% → 96%.

## 0.2.0 — 2026-11-27

### Added
- **Outline and section reading:** `fetch_page` with `outline: true` returns headings with section sizes and a one-line preview; `section` returns one part. 82–91% fewer characters than the whole page on long documents.
- English-first README (Korean in README.ko.md).

### Fixed
- Wikipedia and other MediaWiki sites lost most section headings.
- Namuwiki articles were cut to one block.
- Reddit's "Prove your humanity" page is reported as a bot check.
- Empty responses (e.g. Amazon's HTTP 202) no longer crash extraction.

## 0.1.0 — 2026-11-26

First release: `fetch_page` and `fetch_pages`, Readability-based Markdown with source line, PDF text, legacy encodings, Naver Blog/Cafe handling, headless Chrome/Edge fallback, private-network blocking, 10-minute cache.
