# Benchmark (pages chosen after development): 31 Korean web pages

These pages were listed (bench/sources-holdout.json, committed before any run) on sites linkbrief was never fixed for and has no rule for, and were run once. They are not used to change linkbrief.

Answer facts built 2026-11-30 from what Chrome shows on each page (`bench/build.mjs`); run 2026-11-30 with `node bench/run.mjs --holdout`.
Each page has 3 facts: short pieces of its main text, spread over the article (a few were picked by hand where the automatic pick landed in comments or a preview of another article). A tool scores a fact when the piece is in its output, ignoring spaces and Markdown formatting.

Not scored (no tool found any fact): 요즘IT (linkbrief 608 chars, linkbrief, no site rules 608 chars, readability 1359 chars, jina 436 chars). Usually the site showed a bot check to every request from the test machine, or all extractors took the same wrong block.

| Tool | Facts found | 95% range | Pages with every fact | Paragraph coverage | Precision | Failed pages | Median output (chars) | Total output (chars) | Median time |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| linkbrief | **88%** | 80–96% | 23 / 31 | 85% | 77% | 1 | 2,472 | 132,676 | 0.2 s |
| linkbrief, no site rules | **91%** | 86–97% | 24 / 31 | 89% | 75% | 0 | 2,472 | 138,797 | 0.1 s |
| readability | **85%** | 75–94% | 22 / 31 | 82% | 67% | 0 | 2,465 | 151,348 | 0.1 s |
| jina | **99%** | 97–100% | 30 / 31 | 98% | 26% | 0 | 17,862 | 858,036 | 6.7 s |
| raw HTML | — | — | — | — | — | — | 118,905 | 4,983,255 | — |

Paragraph coverage: share of the page's visible article paragraphs (the front 60% of paragraphs of 60+ characters, outside menus, headers, footers and sidebars) whose middle 20 characters are in the output; a failed page counts as 0. Precision: share of the output, in 30-character pieces, that Chrome shows on the page outside menus, headers, footers and sidebars; link addresses, image addresses and a tool's own notes count against it. Both use Chrome's view of the page on the day of the run.

95% range: the facts-found share when the scored pages are resampled 10,000 times (bootstrap over pages; fixed seed). linkbrief's lead over the others, in percentage points: readability 3 points (95% range -3–11); jina -11 points (95% range -19–-3). A range that includes 0 means this many pages cannot tell the two apart.

Characters, not tokens: Korean text costs roughly one token per 1–2 characters depending on the model's tokenizer.

## Per page

| Page | Category | linkbrief | linkbrief, no site rules | readability | jina |
|---|---|---:|---:|---:|---:|
| [한국일보](https://www.hankookilbo.com/news/article/A2026113010080003214) | news | 2/3 · 908 | 2/3 · 908 | 3/3 · 980 | 3/3 · 27,896 |
| [연합뉴스TV](https://www.yonhapnewstv.co.kr/news/MYH202611301528183) | news | 3/3 · 4,548 | 3/3 · 4,548 | 3/3 · 8,702 | 3/3 · 9,989 |
| [경기일보](https://www.kyeonggi.com/article/20261130580292) | news | 3/3 · 1,491 | 3/3 · 1,491 | 3/3 · 1,507 | 3/3 · 15,173 |
| [매일신문](https://www.imaeil.com/page/view/2026113010543252248) | news | 2/3 · 1,341 | 2/3 · 1,341 | 2/3 · 1,379 | 3/3 · 40,150 |
| [뉴스핌](https://www.newspim.com/news/view/20261130001017) | news | 3/3 · 2,435 | 3/3 · 2,435 | 3/3 · 2,465 | 3/3 · 37,080 |
| [이투데이](https://www.etoday.co.kr/news/view/2654818) | news | 3/3 · 3,753 | 3/3 · 3,753 | 3/3 · 10,149 | 3/3 · 10,269 |
| [텐아시아](https://www.tenasia.co.kr/article/2026113089234) | news | 3/3 · 1,182 | 3/3 · 1,182 | 3/3 · 1,730 | 3/3 · 9,632 |
| [서울신문](https://www.seoul.co.kr/news/economy/2026/11/30/20261130500169) | news | 3/3 · 2,687 | 3/3 · 2,687 | 3/3 · 2,772 | 3/3 · 62,196 |
| [문화일보](https://www.munhwa.com/article/11635163) | news | 3/3 · 2,554 | 3/3 · 2,554 | 3/3 · 1,375 | 3/3 · 17,705 |
| [헤럴드경제](https://biz.heraldcorp.com/article/10954198) | news | 3/3 · 1,112 | 3/3 · 1,112 | 3/3 · 1,333 | 3/3 · 21,430 |
| [이데일리](https://www.edaily.co.kr/News/Read?newsId=02843766645650968) | news | 3/3 · 2,191 | 3/3 · 2,191 | 3/3 · 2,468 | 3/3 · 49,223 |
| [파이낸셜뉴스](https://www.fnnews.com/news/202611301512370107) | news | 3/3 · 1,277 | 3/3 · 1,277 | 3/3 · 1,423 | 3/3 · 17,862 |
| [한국경제](https://www.hankyung.com/article/2026113088556) | news | 3/3 · 1,852 | 3/3 · 1,852 | 3/3 · 2,993 | 3/3 · 16,062 |
| [JTBC](https://news.jtbc.co.kr/article/NB12330458) | news | fail | 3/3 · 6,121 | 0/3 · 142 | 3/3 · 28,210 |
| [아이뉴스24](https://www.inews24.com/view/2029430) | news | 3/3 · 2,472 | 3/3 · 2,472 | 3/3 · 2,713 | 3/3 · 2,869 |
| [프레시안](https://www.pressian.com/pages/articles/2026113014363322771) | news | 2/3 · 720 | 2/3 · 720 | 2/3 · 717 | 3/3 · 16,200 |
| [시사IN](https://www.sisain.co.kr/news/articleView.html?idxno=58896) | news | 2/3 · 697 | 2/3 · 697 | 2/3 · 880 | 3/3 · 12,167 |
| [부산일보](https://www.busan.com/view/busan/view.php?code=2026113012325277353) | news | 1/3 · 969 | 1/3 · 969 | 1/3 · 1,086 | 3/3 · 29,843 |
| [디지털타임스](https://www.dt.co.kr/article/12098001) | news | 2/3 · 3,199 | 2/3 · 3,199 | 2/3 · 765 | 3/3 · 43,516 |
| [데일리안](https://www.dailian.co.kr/news/view/1721302) | news | 3/3 · 1,993 | 3/3 · 1,993 | 3/3 · 1,829 | 3/3 · 33,216 |
| [뉴스1](https://www.news1.kr/sports/soccer/6370707) | news | 3/3 · 6,205 | 3/3 · 6,205 | 0/3 · 3,088 | 3/3 · 47,208 |
| [토스](https://toss.tech/article/multi-task-learning-in-finance) | tech | 3/3 · 8,209 | 3/3 · 8,209 | 3/3 · 8,595 | 3/3 · 8,714 |
| [카카오페이](https://tech.kakaopay.com/post/multi-agent-ai-code-reviewer-jorgit/) | tech | 3/3 · 13,384 | 3/3 · 13,384 | 3/3 · 14,527 | 3/3 · 17,459 |
| [LY Corp](https://techblog.lycorp.co.jp/ko/similar-text-filter-minhash-knn) | tech | 3/3 · 16,676 | 3/3 · 16,676 | 3/3 · 19,436 | 3/3 · 19,665 |
| [요즘IT (not scored)](https://yozm.wishket.com/magazine/detail/4065/) | tech | 0/3 · 608 | 0/3 · 608 | 0/3 · 1,359 | 0/3 · 436 |
| [올리브영](https://oliveyoung.tech/2026-11-27/global-offline-system-open/) | tech | 3/3 · 7,735 | 3/3 · 7,735 | 3/3 · 8,383 | 3/3 · 8,478 |
| [한국민족문화대백과](https://encykorea.aks.ac.kr/Article/E0059663) | reference | 3/3 · 12,613 | 3/3 · 12,613 | 3/3 · 14,520 | 3/3 · 17,164 |
| [React 한국어](https://ko.react.dev/learn/thinking-in-react) | docs | 3/3 · 15,212 | 3/3 · 15,212 | 3/3 · 17,531 | 3/3 · 26,755 |
| [Vue 한국어](https://ko.vuejs.org/guide/introduction.html) | docs | 3/3 · 5,502 | 3/3 · 5,502 | 3/3 · 7,458 | 3/3 · 7,641 |
| [Kubernetes 한국어](https://kubernetes.io/ko/docs/concepts/overview/) | docs | 3/3 · 5,361 | 3/3 · 5,361 | 2/3 · 5,797 | 2/3 · 124,397 |
| [Next.js 한국어](https://nextjs-ko.org/docs) | docs | 2/3 · 1,981 | 2/3 · 1,981 | 2/3 · 2,151 | 3/3 · 77,046 |
| [Git 책 한국어](https://git-scm.com/book/ko/v2/%EC%8B%9C%EC%9E%91%ED%95%98%EA%B8%B0-%EB%B2%84%EC%A0%84-%EA%B4%80%EB%A6%AC%EB%9E%80%3F) | docs | 3/3 · 2,417 | 3/3 · 2,417 | 3/3 · 2,454 | 3/3 · 2,821 |

Cells: facts found · output characters.
