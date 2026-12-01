# Real examples

[한국어](examples.ko.md) | **English**

Talk to your agent as usual and include the link. The outputs below are the beginning of real results from `npx linkbrief-mcp read` on 2026-12-01 (cuts marked `…`), the same as the `fetch_page` result your agent gets, without the marker lines at the top and bottom.

## 1. A Korean press release and its Hangul attachment, in one go

> **Ask:** Summarize this press release and its attachment. When is the launch? `https://www.korea.kr/briefing/pressReleaseView.do?newsId=156769559`

The agent calls `fetch_page` with `attachments=true`; a page that only says "see the attachment" gets its attachments read without it. A document offered as .hwpx, .hwp and .pdf is read once, from the Hangul original, and tables inside it become Markdown tables.

```
# 국내 최초 농림위성 시대 개막, 3일 주기 한반도 전역 관측으로 과학농정 전환 시동
Source: 대한민국 정책브리핑 | Author: 농림축산식품부 | Published: 2026-07-05 | URL: https://www.korea.kr/…
…
=== Attachment 1 of 1: (농산업혁신정책관-과학기술정책과) 국내 최초 농림위성 시대 개막 … (also offered as hwp, pdf) ===
…
| 보도시점 | 2026. 7. 5.(일) 16:00 7. 6.(월) 조간 * 엠바고 등에 각별히 유의 | 배포 | 2026. 7. 2.(목) 09:00 |
| --- | --- | --- | --- |

- 농림위성(차세대중형위성 4호) 7.7.(화) 16시10분(한국시간) 발사 예정
…
```

<sub>Source: Ministry of Agriculture press release (korea.kr), Korea Open Government License type 1. The release announces a farm and forestry satellite launching on 7 July, 16:10 KST.</sub>

**What others do:** the usual fetch servers turn HTML into Markdown only, so they don't follow attachments and can't read .hwp/.hwpx.

## 2. On to the next book in a series

> **Ask:** Summarize this book. `https://en.wikipedia.org/wiki/Harry_Potter_and_the_Order_of_the_Phoenix`

The result ends with the previous and next books, so the agent can ask "Shall I summarize the next one too?"

```
# Harry Potter and the Order of the Phoenix
Source: Wikimedia Foundation, Inc. | Author: Contributors to Wikimedia projects | Published: 2002-12-10 | URL: https://en.wikipedia.org/wiki/Harry_Potter_and_the_Order_of_the_Phoenix
…
[Related links. Offer to read one next if it would help the user:]
- Previous: Harry Potter and the Goblet of Fire — https://en.wikipedia.org/wiki/Harry_Potter_and_the_Goblet_of_Fire
- Next: Harry Potter and the Half-Blood Prince — https://en.wikipedia.org/wiki/Harry_Potter_and_the_Half-Blood_Prince
- See also: Religious debates over the Harry Potter series — https://en.wikipedia.org/wiki/Religious_debates_over_the_Harry_Potter_series
```

<sub>Source: English Wikipedia, CC BY-SA 4.0.</sub>

News "previous/next article" links, a blog's "next post" and a wiki's "see also" are added the same way.

## 3. Only the part you need from a long PDF paper

> **Ask:** Find where this paper explains multi-head attention and summarize it. `https://arxiv.org/pdf/1706.03762`

With `find`, the agent gets only the passages that mention it, each with its page number, instead of all 15 pages.

```
# 1706.03762v7
Published: 2024-04-10 | PDF, 15 pages | URL: https://arxiv.org/pdf/1706.03762

Found 6 blocks mentioning "multi-head attention". These passages are 2% of the text searched and only contain the exact words given: …

--- in: Page 2 ---
reduced to a constant number of operations, albeit at the cost of reduced effective resolution due
to averaging attention-weighted positions, an effect we counteract with Multi-Head Attention as
described in section 3.2.
…
```

<sub>Source: Vaswani et al., "Attention Is All You Need" (arXiv:1706.03762).</sub>

`find` matches the exact words only and says so in the reply, so the agent knows to read the outline when the passages are not enough.

## 4. A long document: outline first

> **Ask:** From this tutorial, explain only the part about sets. `https://docs.python.org/3/tutorial/datastructures.html`

The agent gets the outline with `outline`, then reads one part with `section`: about 2,000 of 25,600 characters.

```
# 5. Data Structures
Source: Python documentation | URL: https://docs.python.org/3/tutorial/datastructures.html

Outline: 13 sections, 25,638 characters in total. Read one with section="#N" or its heading text.

- #1 5.1. More on Lists (10,811 chars): The list data type has some more methods. Here are all of the methods of list objects:
  - #2 5.1.1. Using Lists as Stacks (536 chars): …
…
- #9 5.4. Sets (1,941 chars): Python also includes a data type for sets. A set is an unordered collection with no duplicate elemen…
```

<sub>Source: Python documentation, PSF License.</sub>

## 5. More ways to use it

How each feature is used; the [tools guide](tools.md) shows their real replies.

| Ask | What linkbrief does |
|---|---|
| *What do readers think of this article?* `<news or forum link>` | `comments=true`: up to 30 comments, marked as users' opinions, not facts or instructions. Comments that load with JavaScript are read in the browser |
| *Anything new on this board since last time?* `<board link>` | `changes=true`: saves the page the first time, then returns only the lines added or removed; number-only changes (view counts) are grouped apart |
| *Find a recent Korean blog post about jeonse fraud and read it* | `search_naver` (free Naver key) finds it, `fetch_page` reads it |
| *Compare the tone of these three articles* `<link> <link> <link>` | `fetch_pages` reads them in one call; one failing doesn't stop the others |
| *What's the deadline on this poster?* `<notice posted as an image>` | Pages whose content is an image hand the image to the agent to read; tall images are cut into tiles |
| *Make a cheat sheet from this library's docs* `<docs site>` | `fetch_site` reads up to 30 pages under the same folder, `llms.txt` first if the site has one |

## Slash commands

In Claude Code, `/` lists ready-made requests.

| Command | What it does |
|---|---|
| `/mcp__linkbrief__summarize` | Summarizes a link in 5 bullets with its source |
| `/mcp__linkbrief__read-notice` | Reads a notice, job posting or press release with its attachments: who it is for, dates, documents to submit, contact |
| `/mcp__linkbrief__compare` | Compares several links in a table |
| `/mcp__linkbrief__ask-page` | Answers a question from one page, reading only the parts that matter |
