# Benchmark (pages chosen after development): 30 Korean web pages

These pages were listed (bench/sources-holdout.json, committed before any run) on sites linkbrief was never fixed for and has no rule for, and were run once. They are not used to change linkbrief.

Answer facts built 2026-11-30 from what Chrome shows on each page (`bench/build.mjs`); run 2026-12-01 with `node bench/run.mjs --holdout`.
Each page has 3 facts: short pieces of its main text, spread over the article (a few were picked by hand where the automatic pick landed in comments or a preview of another article). A tool scores a fact when the piece is in its output, ignoring spaces and Markdown formatting.

Not scored (no tool found any fact): 연합뉴스TV (linkbrief 5469 chars, linkbrief, no site rules 5469 chars, readability 10520 chars, jina 12020 chars, readability, links removed 6402 chars, jina, links removed 5514 chars); 요즘IT (linkbrief 608 chars, linkbrief, no site rules 608 chars, readability 1359 chars, jina 436 chars, readability, links removed 504 chars, jina, links removed 390 chars). Usually the site showed a bot check to every request from the test machine, or all extractors took the same wrong block.

| Tool | Facts found | 95% range | Pages with every fact | Paragraph coverage | Precision | Failed pages | Median output (chars) | Total output (chars) | Median time |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| linkbrief | **89%** | 82–96% | 22 / 30 | 87% | 73% | 0 | 2,472 | 134,969 | 0.3 s |
| linkbrief, no site rules | **86%** | 77–93% | 21 / 30 | 83% | 76% | 1 | 2,435 | 129,059 | 0.2 s |
| readability | **82%** | 72–91% | 20 / 30 | 80% | 68% | 0 | 2,465 | 142,625 | 0.1 s |
| jina | **88%** | 78–98% | 25 / 30 | 86% | 22% | 1 | 19,730 | 823,535 | 7.0 s |
| readability, links removed | **82%** | 72–91% | 20 / 30 | 80% | 84% | 0 | 1,767 | 121,398 | 0.0 s |
| jina, links removed | **89%** | 79–98% | 26 / 30 | 87% | 44% | 1 | 8,206 | 313,319 | 0.0 s |
| raw HTML | — | — | — | — | — | — | 118,905 | 4,949,571 | — |

Paragraph coverage: share of the page's visible article paragraphs (the front 60% of paragraphs of 60+ characters, outside menus, headers, footers and sidebars) whose middle 20 characters are in the output; a failed page counts as 0. Precision: share of the output, in 30-character pieces, that Chrome shows on the page outside menus, headers, footers and sidebars; link addresses, image addresses and a tool's own notes count against it. Both use Chrome's view of the page on the day of the run.

95% range: the facts-found share when the scored pages are resampled 10,000 times (bootstrap over pages; fixed seed). linkbrief's lead over the others, in percentage points: readability 7 points (95% range -2–17); jina 1 points (95% range -8–11); readability, links removed 7 points (95% range 0–17); jina, links removed 0 points (95% range -9–10). A range that includes 0 means this many pages cannot tell the two apart.

Characters, not tokens: Korean text costs roughly one token per 1–2 characters depending on the model's tokenizer.

## Per page

| Page | Category | linkbrief | linkbrief, no site rules | readability | jina | readability, links removed | jina, links removed |
|---|---|---:|---:|---:|---:|---:|---:|
| [한국일보](https://www.hankookilbo.com/news/article/A2026113010080003214) | news | 2/3 · 908 | 2/3 · 908 | 3/3 · 980 | 3/3 · 28,294 | 2/3 · 790 | 3/3 · 7,359 |
| [연합뉴스TV (not scored)](https://www.yonhapnewstv.co.kr/news/MYH202611301528183) | news | 0/3 · 5,469 | 0/3 · 5,469 | 0/3 · 10,520 | 0/3 · 12,020 | 0/3 · 6,402 | 0/3 · 5,514 |
| [경기일보](https://www.kyeonggi.com/article/20261130580292) | news | 3/3 · 1,491 | 3/3 · 1,491 | 3/3 · 1,507 | 3/3 · 15,374 | 3/3 · 1,398 | 3/3 · 5,446 |
| [매일신문](https://www.imaeil.com/page/view/2026113010543252248) | news | 2/3 · 1,341 | 2/3 · 1,341 | 2/3 · 1,379 | fail | 2/3 · 1,232 | fail |
| [뉴스핌](https://www.newspim.com/news/view/20261130001017) | news | 3/3 · 2,435 | 3/3 · 2,435 | 3/3 · 2,465 | 3/3 · 38,730 | 3/3 · 2,333 | 3/3 · 11,964 |
| [이투데이](https://www.etoday.co.kr/news/view/2654818) | news | 1/3 · 3,811 | 1/3 · 3,811 | 1/3 · 10,257 | 1/3 · 10,431 | 1/3 · 5,080 | 1/3 · 4,538 |
| [텐아시아](https://www.tenasia.co.kr/article/2026113089234) | news | 3/3 · 1,182 | 3/3 · 1,182 | 3/3 · 1,726 | 3/3 · 1,880 | 3/3 · 1,200 | 3/3 · 1,280 |
| [서울신문](https://www.seoul.co.kr/news/economy/2026/11/30/20261130500169) | news | 3/3 · 2,687 | 3/3 · 2,687 | 3/3 · 2,772 | 3/3 · 62,196 | 3/3 · 2,582 | 3/3 · 13,754 |
| [문화일보](https://www.munhwa.com/article/11635163) | news | 3/3 · 2,539 | 3/3 · 2,539 | 3/3 · 1,375 | 3/3 · 17,659 | 3/3 · 1,215 | 3/3 · 5,884 |
| [헤럴드경제](https://biz.heraldcorp.com/article/10954198) | news | 3/3 · 1,112 | 3/3 · 1,112 | 3/3 · 1,333 | 3/3 · 23,277 | 3/3 · 1,020 | 3/3 · 8,019 |
| [이데일리](https://www.edaily.co.kr/News/Read?newsId=02843766645650968) | news | 3/3 · 2,191 | 3/3 · 2,191 | 3/3 · 2,468 | 3/3 · 49,758 | 3/3 · 2,113 | 3/3 · 14,905 |
| [파이낸셜뉴스](https://www.fnnews.com/news/202611301512370107) | news | 3/3 · 1,277 | 3/3 · 1,277 | 3/3 · 1,423 | 3/3 · 12,350 | 3/3 · 1,214 | 3/3 · 3,730 |
| [한국경제](https://www.hankyung.com/article/2026113088556) | news | 3/3 · 1,852 | 3/3 · 1,852 | 3/3 · 2,993 | 3/3 · 16,336 | 3/3 · 1,749 | 3/3 · 5,985 |
| [JTBC](https://news.jtbc.co.kr/article/NB12330458) | news | 3/3 · 5,910 | fail | 0/3 · 142 | 3/3 · 27,833 | 0/3 · 104 | 3/3 · 8,529 |
| [아이뉴스24](https://www.inews24.com/view/2029430) | news | 3/3 · 2,472 | 3/3 · 2,472 | 3/3 · 2,713 | 3/3 · 26,374 | 3/3 · 2,515 | 3/3 · 9,853 |
| [프레시안](https://www.pressian.com/pages/articles/2026113014363322771) | news | 2/3 · 720 | 2/3 · 720 | 2/3 · 717 | 3/3 · 16,191 | 2/3 · 601 | 3/3 · 3,768 |
| [시사IN](https://www.sisain.co.kr/news/articleView.html?idxno=58896) | news | 2/3 · 697 | 2/3 · 697 | 2/3 · 880 | 3/3 · 12,167 | 2/3 · 582 | 3/3 · 3,398 |
| [부산일보](https://www.busan.com/view/busan/view.php?code=2026113012325277353) | news | 1/3 · 969 | 1/3 · 969 | 1/3 · 1,086 | 1/3 · 33,377 | 1/3 · 891 | 1/3 · 17,718 |
| [디지털타임스](https://www.dt.co.kr/article/12098001) | news | 2/3 · 3,187 | 2/3 · 3,187 | 2/3 · 760 | 3/3 · 44,019 | 2/3 · 660 | 3/3 · 12,504 |
| [데일리안](https://www.dailian.co.kr/news/view/1721302) | news | 3/3 · 2,219 | 3/3 · 2,219 | 3/3 · 1,829 | 3/3 · 32,097 | 3/3 · 1,747 | 3/3 · 6,812 |
| [뉴스1](https://www.news1.kr/sports/soccer/6370707) | news | 3/3 · 6,222 | 3/3 · 6,222 | 0/3 · 3,087 | 3/3 · 47,547 | 0/3 · 915 | 3/3 · 10,935 |
| [토스](https://toss.tech/article/multi-task-learning-in-finance) | tech | 3/3 · 8,209 | 3/3 · 8,209 | 3/3 · 8,595 | 3/3 · 8,714 | 3/3 · 8,164 | 3/3 · 8,206 |
| [카카오페이](https://tech.kakaopay.com/post/multi-agent-ai-code-reviewer-jorgit/) | tech | 3/3 · 13,384 | 3/3 · 13,384 | 3/3 · 14,527 | 3/3 · 17,459 | 3/3 · 13,227 | 3/3 · 13,302 |
| [LY Corp](https://techblog.lycorp.co.jp/ko/similar-text-filter-minhash-knn) | tech | 3/3 · 17,333 | 3/3 · 17,333 | 3/3 · 19,317 | 3/3 · 19,730 | 3/3 · 17,767 | 3/3 · 18,071 |
| [요즘IT (not scored)](https://yozm.wishket.com/magazine/detail/4065/) | tech | 0/3 · 608 | 0/3 · 608 | 0/3 · 1,359 | 0/3 · 436 | 0/3 · 504 | 0/3 · 390 |
| [올리브영](https://oliveyoung.tech/2026-11-27/global-offline-system-open/) | tech | 3/3 · 7,735 | 3/3 · 7,735 | 3/3 · 8,383 | 3/3 · 8,478 | 3/3 · 7,872 | 3/3 · 7,777 |
| [한국민족문화대백과](https://encykorea.aks.ac.kr/Article/E0059663) | reference | 3/3 · 12,613 | 3/3 · 12,613 | 3/3 · 14,520 | 3/3 · 17,164 | 3/3 · 12,525 | 3/3 · 12,560 |
| [React 한국어](https://ko.react.dev/learn/thinking-in-react) | docs | 3/3 · 15,212 | 3/3 · 15,212 | 3/3 · 17,531 | 3/3 · 26,755 | 3/3 · 16,504 | 3/3 · 18,691 |
| [Vue 한국어](https://ko.vuejs.org/guide/introduction.html) | docs | 3/3 · 5,502 | 3/3 · 5,502 | 3/3 · 7,458 | 3/3 · 7,641 | 3/3 · 6,047 | 3/3 · 5,696 |
| [Kubernetes 한국어](https://kubernetes.io/ko/docs/concepts/overview/) | docs | 3/3 · 5,361 | 3/3 · 5,361 | 2/3 · 5,797 | 2/3 · 124,135 | 3/3 · 5,284 | 3/3 · 48,955 |
| [Next.js 한국어](https://nextjs-ko.org/docs) | docs | 2/3 · 1,981 | 2/3 · 1,981 | 2/3 · 2,151 | 3/3 · 77,093 | 2/3 · 1,767 | 3/3 · 23,439 |
| [Git 책 한국어](https://git-scm.com/book/ko/v2/%EC%8B%9C%EC%9E%91%ED%95%98%EA%B8%B0-%EB%B2%84%EC%A0%84-%EA%B4%80%EB%A6%AC%EB%9E%80%3F) | docs | 3/3 · 2,417 | 3/3 · 2,417 | 3/3 · 2,454 | 0/3 · 476 | 3/3 · 2,300 | 0/3 · 241 |

Cells: facts found · output characters.
