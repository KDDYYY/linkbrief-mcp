# Benchmark

[한국어](benchmark.ko.md) | **English**

Measured on 2026-12-01 from one PC in Korea. We built and ran this ourselves; the method and every per-page result are public, and anyone can rerun it.

## In one line

**linkbrief gets as much of the article text as Jina Reader, with output about the size of the usual Readability approach.** Its extraction is on a par with other good tools; there is no evidence that it is better. What sets it apart is access (Korean sites WebFetch refuses), documents (Hangul files, attachments) and safety.

## What is measured

For each page, three short pieces of the article are taken from **what Chrome shows on screen, not from any tool under test**, and each tool's whole output (no length limit) is checked.

| Measure | Meaning |
|---|---|
| Text found | How many of the 3 pieces are in the output |
| 95% range | From resampling the pages 10,000 times; wide, because the page counts are small |
| Paragraph coverage | Share of the page's visible article paragraphs in the output; low when an article is cut |
| Precision | Share of the output that Chrome shows as the page's content; menus, footers, link addresses and a tool's own notes count against it |
| Size | Total output characters; about 4 characters per token in English, 1–2 in Korean |

**Also measured with links removed.** linkbrief leaves link addresses out by default; Jina Reader and the Readability approach keep them. So each also gets a row with link and image addresses removed from the same output ("links removed"). Those rows are the fair comparison.

Found on the way: link markup (`[text](address)`) splits sentences, so tools that keep links scored lower than they deserved. Jina's earlier 84% in the README was low for that reason.

## Results

### Korean sites never used in development (30 pages)

The [list](../bench/sources-holdout.json) was committed before the first run, and linkbrief is not changed using this set.

| | Text found | 95% range | Paragraph coverage | Precision | Size |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **89%** | 82–96% | 87% | 73% | 0.13 M chars |
| Readability, links removed | 82% | 72–91% | 80% | **84%** | 0.12 M |
| Jina Reader, links removed | 89% | 79–98% | 87% | 44% | 0.31 M |
| Jina Reader (as is) | 88% | 78–98% | 86% | 22% | 0.82 M |

### English sites never used in development (28 pages)

The [list](../bench/sources-en.json) was committed before the first run.

| | Text found | 95% range | Paragraph coverage | Precision | Size |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **90%** | 81–98% | 91% | 85% | 0.55 M chars |
| Readability, links removed | 85% | 73–94% | 85% | **90%** | 0.53 M |
| Jina Reader, links removed | 93% | 83–99% | 93% | 81% | 0.62 M |
| Jina Reader (as is) | 92% | 83–99% | 92% | 55% | 1.08 M |

### Korean pages used during development (51 pages)

Pages linkbrief was checked against while it was built, so the set favours it; four of them are pages linkbrief was fixed for.

| | Text found | 95% range | Paragraph coverage | Precision | Size |
|---|---:|---:|---:|---:|---:|
| **linkbrief** | **97%** | 91–100% | 90% | 76% | 0.63 M chars |
| linkbrief, per-site rules off | 95% | 88–99% | 90% | 76% | 0.62 M |
| Readability, links removed | 83% | 72–92% | 83% | **81%** | 0.67 M |
| Jina Reader, links removed | 92% | 84–98% | 91% | 64% | 0.81 M |
| Jina Reader (as is) | 86% | 78–94% | 85% | 31% | 2.39 M |

## Reading the results

- **Text found:**
  - On unseen sites (Korean and English), the difference between linkbrief and Jina is within the 95% range: **they cannot be told apart.**
  - The lead over Readability sits at the edge of the range (Korean −2 to +17, English 0 to +15).
  - Only on the development set is linkbrief clearly ahead of Readability (+14, range 5 to 24).
- **Size:** about the same as Readability with links removed, 10–60% less than Jina with links removed, and 2–6 times less than Jina as is.
- **Precision:**
  - **Readability with links removed is the cleanest.**
  - linkbrief adds a source line, previous/next links and an attachment list, which count against it here: useful to an agent, noise when only the article counts.
- **What is missed:** on unseen sites linkbrief missed 10–11% of the pieces. For a summarizing tool, a missing part of the article can matter more than saved tokens; check the original for important documents.
- **Per-site rules:** with all of them off, the development set drops only from 97% to 95%. Most of the score comes from the general extraction.

## Access: what WebFetch can't open

Claude Code's WebFetch returns a small model's answer instead of the page, so it cannot be measured the same way (nor scripted). Only access is compared:

- It could not open 13 of the 51 Korean development pages.
- 9 of them (Naver Blog and News, Yonhap, Chosun, JoongAng, Dong-A, Maeil Business, Hankyoreh, KBS) were refused outright.
- According to public analyses, WebFetch asks Anthropic whether a domain may be fetched before fetching it, and these seem to be refused at that step.

Tools that fetch from your own PC, like the official fetch MCP, have no such refusals; the "Readability" rows above work that way. So the access advantage is over WebFetch, not over every tool.

## Limits

- **Sample:** 28–51 pages per set, hence 95% ranges of about ±10 points.
- **Measurement:** one day, one PC, one network. Sites and articles change daily: rerun a day later with the same code, Jina went from 99% to 88%, and some articles had changed.
- **Not measured:**
  - pages behind a login;
  - communities whose posts are too short to score this way;
  - the quality of summaries or answers: only what reaches the agent, and how much.
- **AI opt-outs:** measured with the AI opt-out check off; with default settings Daum News, Hankyoreh and others ask Claude not to read them and are refused.
- **A bug found with this set, and fixed:**
  - On the English set, nature.com failed for linkbrief only, with "Too many redirects": a cookie its sign-in host (idp.nature.com) set for the whole site was not sent back, so the redirects looped.
  - Being a cookie bug that affects any site, not a rule for one site, it was fixed.
  - After the fix, linkbrief scores 78/84 (93%) on the English set. As that set pointed to the fix, this number is no longer an "unseen sites" result; the table keeps the pre-fix run.

## How much results vary between runs

Same code, same page lists, one day apart:

| Set | Date | linkbrief | Readability | Jina Reader |
|---|---|---:|---:|---:|
| Korean unseen | 2026-11-30 | 88% | 85% | 99% |
| | 2026-12-01 | 89% | 82% | 88% |
| Korean development | 2026-11-30 | 99% | 82% | 84% |
| | 2026-12-01 | 97% | 80% | 86% |

<sub>Results with links kept, for both days; the links-removed rows were first measured on 12-01.</sub>

Three causes:
- **Articles change.** Corrections and updates remove the pieces taken earlier.
- **Requests fail now and then.** Timeouts, temporary blocks, slow browser retries; most of Jina's 99% → 88% is this.
- **Pages that need the browser** can differ even between runs on the same day.

So a single run cannot show a 1–2 point difference. Read the results with their 95% ranges and as of their date.

## Rerun it

```bash
node bench/build.mjs [--holdout | --english]             # answer pieces (needs Chrome)
node bench/build.mjs --visible [--holdout | --english]   # what Chrome shows, for precision and coverage
node bench/run.mjs [--holdout | --english]               # measure (slow: Jina's free rate limit)
```

Per-page results: [Korean development](../bench/RESULTS.md), [Korean unseen](../bench/RESULTS-holdout.md), [English unseen](../bench/RESULTS-en.md).
