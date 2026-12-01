# Maintenance: how breakage is found

[한국어](maintenance.ko.md) | **English**

linkbrief reads web pages, so when a site changes, results can quietly get worse. Here is how that is kept in check, and the limits.

## Few per-site rules

Most pages are read by the general extraction, whatever the site. There are only 10 per-site rules (`sites.mjs`).

| Rule | What it does | Breaks when |
|---|---|---|
| `github-issue`, `github-blob` | Issues, PRs and code files through GitHub's official API | GitHub's API changes |
| `stack-exchange` | Questions and answers through Stack Exchange's official API | The API changes |
| `hacker-news` | Posts and comments through Hacker News' official API | The API changes |
| `arxiv-abs` | A paper's abstract page address to its PDF | The address format changes |
| `naver-blog` | A blog address to the mobile address that holds the post | Naver changes its addresses |
| `namuwiki` | Picks the article area | Namuwiki's layout changes |
| Two job sites | A posting address to the posting's own page | Their addresses change |
| `google-search` | Refuses search result pages, which block automated access | — |

As the benchmark's "per-site rules off" row shows, turning every rule off lowers the development set only from 97% to 95% (measured 2026-12-01). When a rule breaks, the page usually still reads through the general extraction.

## Four ways breakage is found

1. **Weekly automatic check (GitHub Actions)**
   - Every Monday about 40 sites in Korea and abroad are actually read; below 80% the run fails.
   - GitHub's runners are abroad, so Korean sites that refuse foreign addresses can't be checked there.
2. **Korean check (`npm run check:ko`)**
   - Reads the ~80 Korean benchmark pages; meaningful only from a PC in Korea.
   - To keep the result table in a file:

   ```powershell
   $env:GITHUB_STEP_SUMMARY = "C:\linkbrief-check\$(Get-Date -Format yyyy-MM-dd).md"; npm run check:ko
   ```

   - Scheduled weekly in Windows Task Scheduler, it covers the Korean sites GitHub can't see. When failures rise, look at what changed on those sites that week.
3. **Benchmark reruns**
   - `node bench/run.mjs`, with `--holdout` or `--english`, measures again.
   - A lower score with the same code means a site changed.
   - Articles being corrected or updated lower it too, so check page by page.
4. **User reports**
   - Failures that may be a site linkbrief does not handle yet carry a link to a GitHub issue.
   - Address, error and version are filled in; the user only has to submit it.

## Principles for the feature scope

More features mean more places to break. So:
- **General fixes first:** fix with general handling that helps many sites rather than a rule for one (examples: page furniture, hidden text, AI summary panels).
- **Regression tests:** every fix leaves a test; test HTML is written by hand, never copied from a real article.
- **Check on unseen sites:** the sets of sites never used in development (about 30 Korean, about 30 English) are not used to change linkbrief. After a fix they show whether it only suited the development pages.
- **Optional features stay off:** comments, change tracking and Naver search run only when asked; if they break, basic reading is unaffected.

## Contributing

```bash
npm install
npm test                    # unit, local server, proxy and fuzz tests (offline)
npm run check:live          # real sites
node page.mjs <URL>         # see what linkbrief extracts from one page
```

Code: `tools.mjs` (MCP tools), `page.mjs` (fetching, safety, extraction, PDFs), `sites.mjs` (per-site rules), `office.mjs`, `browser.mjs`, `robots.mjs`, `search.mjs` (Naver), `changes.mjs`, `cli.mjs`, `guard-proxy.mjs` (the browser's checked connections), `parse-worker.mjs` (documents in a worker).

To support a new site, add a rule to `sites.mjs` (`rewrite`, `pick`, `load` or `refuse`) with a test in `test.mjs`. Test HTML in `fixtures/` must be written by you, not copied from a real article.

"This site doesn't work" issues with the address are especially welcome. Failures that may be a site linkbrief does not handle yet include a link to a prefilled issue (address, error, version); nothing is sent unless you submit it, and the issue is public.
