# Benchmark (pages chosen after development): 28 English web pages

These pages were listed (bench/sources-en.json, committed before any run) on sites linkbrief was never fixed for and has no rule for. They are not used to change linkbrief.

Answer facts built 2026-12-01 from what Chrome shows on each page (`bench/build.mjs`); run 2026-12-01 with `node bench/run.mjs --holdout`.
Each page has 3 facts: short pieces of its main text, spread over the article (a few were picked by hand where the automatic pick landed in comments or a preview of another article). A tool scores a fact when the piece is in its output, ignoring spaces and Markdown formatting.

Not scored (no tool found any fact): AP News (linkbrief failed, linkbrief, no site rules failed, readability failed, jina 328 chars, readability, links removed failed, jina, links removed 236 chars). Usually the site showed a bot check to every request from the test machine, or all extractors took the same wrong block.

| Tool | Facts found | 95% range | Pages with every fact | Paragraph coverage | Precision | Failed pages | Median output (chars) | Total output (chars) | Median time |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| linkbrief | **90%** | 81–98% | 23 / 28 | 91% | 85% | 1 | 10,356 | 547,422 | 0.3 s |
| linkbrief, no site rules | **90%** | 81–98% | 23 / 28 | 91% | 85% | 1 | 10,356 | 547,422 | 0.3 s |
| readability | **83%** | 71–93% | 20 / 28 | 84% | 69% | 1 | 12,772 | 803,254 | 0.1 s |
| jina | **92%** | 83–99% | 23 / 28 | 92% | 55% | 1 | 29,720 | 1,081,205 | 1.2 s |
| readability, links removed | **85%** | 73–94% | 21 / 28 | 85% | 90% | 1 | 9,608 | 528,733 | 0.0 s |
| jina, links removed | **93%** | 83–99% | 24 / 28 | 93% | 81% | 1 | 14,595 | 619,372 | 0.0 s |
| raw HTML | — | — | — | — | — | — | 222,647 | 9,147,177 | — |

Paragraph coverage: share of the page's visible article paragraphs (the front 60% of paragraphs of 60+ characters, outside menus, headers, footers and sidebars) whose middle 20 characters are in the output; a failed page counts as 0. Precision: share of the output, in 30-character pieces, that Chrome shows on the page outside menus, headers, footers and sidebars; link addresses, image addresses and a tool's own notes count against it. Both use Chrome's view of the page on the day of the run.

95% range: the facts-found share when the scored pages are resampled 10,000 times (bootstrap over pages; fixed seed). linkbrief's lead over the others, in percentage points: readability 7 points (95% range 0–18); jina -1 points (95% range -13–10); readability, links removed 6 points (95% range 0–15); jina, links removed -2 points (95% range -14–8). A range that includes 0 means this many pages cannot tell the two apart.

Characters, not tokens: English text costs roughly one token per 4 characters.

## Per page

| Page | Category | linkbrief | linkbrief, no site rules | readability | jina | readability, links removed | jina, links removed |
|---|---|---:|---:|---:|---:|---:|---:|
| [NPR](https://www.npr.org/2026/11/30/nx-s1-6058229/why-one-mayor-is-still-a-yes-on-data-centers) | news | 3/3 · 1,192 | 3/3 · 1,192 | 3/3 · 1,748 | 3/3 · 32,320 | 3/3 · 981 | 3/3 · 11,809 |
| [The Guardian](https://www.theguardian.com/commentisfree/2026/nov/30/spain-elections-ending-eight-years-of-progress-pedro-sanchez) | news | 3/3 · 8,537 | 3/3 · 8,537 | fail | 3/3 · 12,227 | fail | 3/3 · 8,421 |
| [AP News (not scored)](https://apnews.com/article/mexico-earthquake-quake-southern-c15263eb16ace908046101ae5d461cb0) | news | fail | fail | fail | 0/3 · 328 | fail | 0/3 · 236 |
| [Al Jazeera](https://www.aljazeera.com/news/2026/11/30/polands-president-blocks-bid-to-ease-restrictions-on-abortion) | news | 3/3 · 3,100 | 3/3 · 3,100 | 3/3 · 3,101 | fail | 3/3 · 2,762 | fail |
| [ABC Australia](https://www.abc.net.au/news/2026-12-01/australia-first-liver-transplant-terminal-bowel-cancer-meeniyan/107399216) | news | 3/3 · 12,659 | 3/3 · 12,659 | 3/3 · 20,222 | 3/3 · 10,143 | 3/3 · 12,531 | 3/3 · 9,649 |
| [The Independent](https://www.independent.co.uk/news/world/australasia/lanlan-yang-rolls-royce-crash-australia-parents-b3093701.html) | news | 3/3 · 4,397 | 3/3 · 4,397 | 3/3 · 4,563 | 3/3 · 56,208 | 3/3 · 4,201 | 3/3 · 16,940 |
| [Euronews](https://www.euronews.com/2026/11/30/six-missing-and-15-injured-after-ship-carrying-gas-cylinders-explodes-in-colombia) | news | 1/3 · 3,083 | 1/3 · 3,083 | 1/3 · 1,028 | 3/3 · 38,486 | 1/3 · 1,028 | 3/3 · 10,477 |
| [The Verge](https://www.theverge.com/gadgets/1046057/best-cyber-monday-deals-2026-tech-gadgets-gift-ideas) | tech news | 3/3 · 37,069 | 3/3 · 37,069 | 3/3 · 120,971 | 3/3 · 137,244 | 3/3 · 37,179 | 3/3 · 36,827 |
| [Ars Technica](https://arstechnica.com/gadgets/2026/11/after-15-months-with-grapheneos-i-wont-go-back-to-stock-android/) | tech news | 3/3 · 18,203 | 3/3 · 18,203 | 3/3 · 25,780 | 3/3 · 26,181 | 3/3 · 18,085 | 3/3 · 18,171 |
| [TechCrunch](https://techcrunch.com/2026/11/30/automattics-troubles-continue-with-more-layoffs-sources-say/) | tech news | 2/3 · 2,663 | 2/3 · 2,663 | 2/3 · 3,387 | 2/3 · 3,572 | 2/3 · 2,572 | 2/3 · 2,579 |
| [Engadget](https://www.engadget.com/gaming/best-handheld-gaming-system-140018863.html) | tech news | 3/3 · 54,268 | 3/3 · 54,268 | 3/3 · 83,882 | 3/3 · 84,202 | 3/3 · 54,279 | 3/3 · 54,318 |
| [Cloudflare blog](https://blog.cloudflare.com/search-for-agents/) | tech blog | 3/3 · 10,000 | 3/3 · 10,000 | 3/3 · 12,772 | 3/3 · 12,929 | 3/3 · 9,608 | 3/3 · 9,480 |
| [GitHub blog](https://github.blog/ai-and-ml/generative-ai/how-ai-code-generation-works/) | tech blog | 3/3 · 16,833 | 3/3 · 16,833 | 2/3 · 19,219 | 2/3 · 40,229 | 3/3 · 16,733 | 3/3 · 33,166 |
| [Mozilla Hacks](https://hacks.mozilla.org/2026/05/behind-the-scenes-hardening-firefox/) | tech blog | 3/3 · 15,387 | 3/3 · 15,387 | 3/3 · 17,505 | 3/3 · 18,617 | 3/3 · 15,214 | 3/3 · 15,933 |
| [Smashing Magazine](https://www.smashingmagazine.com/2026/11/desktop-wallpaper-calendars-december-2026/) | tech blog | 3/3 · 16,036 | 3/3 · 16,036 | 3/3 · 131,160 | 3/3 · 131,645 | 3/3 · 16,076 | 3/3 · 16,128 |
| [Stripe blog](https://stripe.com/blog/custom-software-specialized-workflows-and-other-new-growth-paths-from-saas-platform-summit) | tech blog | 3/3 · 6,818 | 3/3 · 6,818 | 3/3 · 7,569 | 3/3 · 44,929 | 3/3 · 6,786 | 3/3 · 17,404 |
| [Quanta Magazine](https://www.quantamagazine.org/does-behavior-emerge-from-beyond-the-physical-world-20261130/) | science | 3/3 · 16,480 | 3/3 · 16,480 | 3/3 · 17,296 | 3/3 · 17,667 | 3/3 · 16,291 | 3/3 · 16,535 |
| [Nature news](https://www.nature.com/articles/d41586-026-03889-0) | science | fail | fail | 0/3 · 229 | 3/3 · 5,519 | 0/3 · 229 | 3/3 · 4,872 |
| [GOV.UK](https://www.gov.uk/government/news/major-defence-investment-summit-brings-total-private-investment-into-uk-defence-this-year-to-16-billion) | gov | 3/3 · 6,970 | 3/3 · 6,970 | 3/3 · 6,865 | 3/3 · 7,008 | 3/3 · 6,865 | 3/3 · 6,870 |
| [NASA](https://www.nasa.gov/news-release/nasa-science-cargo-launch-aboard-northrop-grumman-crs-25/) | gov | 3/3 · 2,760 | 3/3 · 2,760 | 3/3 · 2,816 | 3/3 · 33,017 | 3/3 · 2,554 | 3/3 · 11,133 |
| [Rust book](https://doc.rust-lang.org/book/ch04-01-what-is-ownership.html) | docs | 3/3 · 25,464 | 3/3 · 25,464 | 3/3 · 28,507 | 3/3 · 29,720 | 3/3 · 26,556 | 3/3 · 26,161 |
| [Effective Go](https://go.dev/doc/effective_go) | docs | 3/3 · 97,967 | 3/3 · 97,967 | 3/3 · 101,157 | 3/3 · 107,545 | 3/3 · 100,461 | 3/3 · 101,038 |
| [Node.js learn](https://nodejs.org/en/learn/getting-started/introduction-to-nodejs) | docs | 3/3 · 4,202 | 3/3 · 4,202 | 3/3 · 4,511 | 3/3 · 4,768 | 3/3 · 4,077 | 3/3 · 4,142 |
| [Django overview](https://docs.djangoproject.com/en/5.2/intro/overview/) | docs | 3/3 · 11,387 | 3/3 · 11,387 | 3/3 · 12,931 | 3/3 · 14,286 | 3/3 · 11,449 | 3/3 · 11,330 |
| [PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial-arch.html) | docs | 2/3 · 1,989 | 2/3 · 1,989 | 2/3 · 1,879 | 2/3 · 2,073 | 2/3 · 1,879 | 2/3 · 1,953 |
| [TypeScript handbook](https://www.typescriptlang.org/docs/handbook/2/everyday-types.html) | docs | 3/3 · 27,219 | 3/3 · 27,219 | 3/3 · 39,723 | 3/3 · 41,273 | 3/3 · 27,401 | 3/3 · 26,581 |
| [Stanford Encyclopedia](https://plato.stanford.edu/entries/consciousness/) | reference | 3/3 · 124,899 | 3/3 · 124,899 | 3/3 · 125,293 | 3/3 · 128,412 | 3/3 · 124,821 | 3/3 · 124,853 |
| [CDC flu](https://www.cdc.gov/flu/about/index.html) | reference | 2/3 · 7,484 | 2/3 · 7,484 | 2/3 · 8,490 | 2/3 · 10,137 | 2/3 · 7,465 | 2/3 · 8,007 |
| [Mayo Clinic](https://www.mayoclinic.org/diseases-conditions/common-cold/symptoms-causes/syc-20351605) | reference | 3/3 · 10,356 | 3/3 · 10,356 | 1/3 · 650 | 3/3 · 30,848 | 1/3 · 650 | 3/3 · 14,595 |

Cells: facts found · output characters.
