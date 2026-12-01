# Benchmark: 51 Korean web pages

Answer facts built 2026-11-30 from what Chrome shows on each page (`bench/build.mjs`); run 2026-12-01 with `node bench/run.mjs`.
Each page has 3 facts: short pieces of its main text, spread over the article (a few were picked by hand where the automatic pick landed in comments or a preview of another article). A tool scores a fact when the piece is in its output, ignoring spaces and Markdown formatting.

Not scored (no tool found any fact): 나무위키 김치 (linkbrief failed, linkbrief, no site rules failed, readability failed, jina 452 chars, readability, links removed failed, jina, links removed 353 chars, webfetch failed); 나무위키 한글 (linkbrief failed, linkbrief, no site rules failed, readability failed, jina 452 chars, readability, links removed failed, jina, links removed 353 chars, webfetch failed); 위키독스 (linkbrief failed, linkbrief, no site rules failed, readability failed, jina 448 chars, readability, links removed failed, jina, links removed 356 chars, webfetch failed). Usually the site showed a bot check to every request from the test machine, or all extractors took the same wrong block.

| Tool | Facts found | 95% range | Pages with every fact | Paragraph coverage | Precision | Failed pages | Median output (chars) | Total output (chars) | Median time |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| linkbrief | **97%** | 91–100% | 48 / 51 | 90% | 76% | 1 | 3,910 | 634,829 | 0.4 s |
| linkbrief, no site rules | **95%** | 88–99% | 47 / 51 | 90% | 76% | 1 | 3,841 | 621,475 | 0.4 s |
| readability | **80%** | 68–90% | 36 / 51 | 77% | 60% | 4 | 5,143 | 1,317,436 | 0.2 s |
| jina | **86%** | 78–94% | 40 / 51 | 85% | 31% | 1 | 32,683 | 2,391,576 | 6.2 s |
| readability, links removed | **83%** | 72–92% | 40 / 51 | 83% | 81% | 4 | 4,263 | 674,378 | 0.0 s |
| jina, links removed | **92%** | 84–98% | 46 / 51 | 91% | 64% | 1 | 11,553 | 812,566 | 0.0 s |
| webfetch | **70%** | 58–80% | 33 / 51 | — | — | 13 | — | — | — |
| raw HTML | — | — | — | — | — | — | 150,192 | 13,355,849 | — |

Paragraph coverage: share of the page's visible article paragraphs (the front 60% of paragraphs of 60+ characters, outside menus, headers, footers and sidebars) whose middle 20 characters are in the output; a failed page counts as 0. Precision: share of the output, in 30-character pieces, that Chrome shows on the page outside menus, headers, footers and sidebars; link addresses, image addresses and a tool's own notes count against it. Both use Chrome's view of the page on the day of the run.

95% range: the facts-found share when the scored pages are resampled 10,000 times (bootstrap over pages; fixed seed). linkbrief's lead over the others, in percentage points: readability 17 points (95% range 8–27); jina 10 points (95% range 1–20); readability, links removed 14 points (95% range 5–24); jina, links removed 5 points (95% range -3–14); webfetch 27 points (95% range 15–41). A range that includes 0 means this many pages cannot tell the two apart.

Without the 4 pages linkbrief was fixed for during its development (카카오, 쇼핑몰 카테고리, 채용 (목록 링크), 채용 (SPA)), facts found over 47 pages: linkbrief 97%, linkbrief, no site rules 97%, readability 85%, jina 88%, readability, links removed 89%, jina, links removed 94%, webfetch 74%.

Characters, not tokens: Korean text costs roughly one token per 1–2 characters depending on the model's tokenizer.

webfetch is Claude Code's built-in WebFetch, run through Claude Code (it cannot be scripted): one call per page asking whether the page contains each fact and for the sentence that holds it; a fact counts only when that sentence contains it. It returns a model's answer rather than the page, so it has no output size, and on long pages it passes on only the first part word for word and summarizes the rest. Raw answers: `bench/webfetch.json`.

## Per page

| Page | Category | linkbrief | linkbrief, no site rules | readability | jina | readability, links removed | jina, links removed | webfetch |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| [네이버 블로그](https://m.blog.naver.com/naverofficial/224491681766) | blog | 3/3 · 5,256 | 3/3 · 5,228 | 3/3 · 6,452 | 3/3 · 6,802 | 3/3 · 5,457 | 3/3 · 5,486 | fail |
| [티스토리](https://notice.tistory.com/2709) | blog | 2/3 · 1,770 | 2/3 · 1,770 | 2/3 · 1,721 | 3/3 · 18,633 | 2/3 · 1,721 | 3/3 · 7,031 | 2/3 |
| [벨로그](https://velog.io/@velopert/veltrends-dev-review) | blog | fail | fail | fail | 3/3 · 18,084 | fail | 3/3 · 16,417 | 2/3 |
| [브런치](https://brunch.co.kr/@brunch/434) | blog | 3/3 · 1,387 | 3/3 · 1,387 | fail | 3/3 · 2,047 | fail | 3/3 · 1,377 | 3/3 |
| [네이버 뉴스](https://n.news.naver.com/article/022/0004178338) | news | 3/3 · 575 | 3/3 · 575 | 3/3 · 494 | 3/3 · 40,489 | 3/3 · 494 | 3/3 · 9,572 | fail |
| [다음 뉴스](https://v.daum.net/v/20261126154125458) | news | 3/3 · 3,773 | 3/3 · 3,773 | 3/3 · 4,661 | 3/3 · 4,818 | 3/3 · 3,884 | 3/3 · 4,003 | 3/3 |
| [연합뉴스](https://www.yna.co.kr/view/AKR20261129054900004) | news | 3/3 · 2,862 | 3/3 · 2,862 | 3/3 · 3,329 | 3/3 · 63,821 | 3/3 · 2,772 | 3/3 · 13,975 | fail |
| [한겨레](https://www.hani.co.kr/arti/society/rights/1289665.html) | news | 3/3 · 3,910 | 3/3 · 3,910 | 3/3 · 4,237 | 3/3 · 30,664 | 3/3 · 3,866 | 3/3 · 9,078 | fail |
| [경향신문](https://www.khan.co.kr/article/202611300600071) | news | 3/3 · 5,666 | 3/3 · 5,666 | 3/3 · 6,707 | 3/3 · 42,011 | 3/3 · 5,667 | 3/3 · 16,574 | 3/3 |
| [중앙일보](https://www.joongang.co.kr/article/25483004) | news | 3/3 · 2,848 | 3/3 · 2,848 | 3/3 · 3,091 | 3/3 · 48,444 | 3/3 · 2,746 | 3/3 · 14,307 | fail |
| [동아일보](https://www.donga.com/news/Society/article/all/20261130/135111676/2) | news | 3/3 · 3,176 | 3/3 · 3,176 | 3/3 · 3,257 | 3/3 · 40,868 | 3/3 · 3,119 | 3/3 · 13,424 | fail |
| [조선일보](https://www.chosun.com/special/announcement/2026/04/21/ZB3FWAUEIFAD3L5HVL4MJDFQUA/) | news | 3/3 · 2,292 | 3/3 · 2,292 | fail | 3/3 · 26,792 | fail | 3/3 · 5,258 | fail |
| [KBS](https://news.kbs.co.kr/news/pc/view/view.do?ncd=8725544) | news | 3/3 · 3,101 | 3/3 · 3,101 | 3/3 · 999 | 3/3 · 32,683 | 3/3 · 999 | 3/3 · 11,183 | fail |
| [SBS](https://news.sbs.co.kr/news/endPage.do?news_id=N1008869351) | news | 3/3 · 731 | 3/3 · 731 | 3/3 · 612 | 3/3 · 39,243 | 3/3 · 612 | 3/3 · 9,355 | 3/3 |
| [YTN](https://www.ytn.co.kr/_ln/0103_202611271247164055) | news | 3/3 · 1,041 | 3/3 · 1,041 | 3/3 · 934 | 3/3 · 24,578 | 3/3 · 934 | 3/3 · 8,576 | 3/3 |
| [매일경제](https://www.mk.co.kr/news/realestate/11937136) | news | 3/3 · 3,467 | 3/3 · 3,467 | 0/3 · 9,517 | 0/3 · 9,590 | 0/3 · 8,449 | 0/3 · 8,361 | fail |
| [전자신문](https://www.etnews.com/20261127000284) | news | 3/3 · 1,855 | 3/3 · 1,855 | 3/3 · 2,250 | 3/3 · 25,072 | 3/3 · 1,761 | 3/3 · 7,598 | 3/3 |
| [ZDNet Korea](https://zdnet.co.kr/view/?no=20261129143409) | news | 3/3 · 5,698 | 3/3 · 5,698 | 3/3 · 5,874 | 3/3 · 6,078 | 3/3 · 5,718 | 3/3 · 5,693 | 3/3 |
| [블로터](https://www.bloter.net/news/articleView.html?idxno=679963) | news | 3/3 · 4,217 | 3/3 · 4,217 | 3/3 · 4,168 | 3/3 · 4,313 | 3/3 · 4,100 | 3/3 · 4,181 | 3/3 |
| [뉴시스](https://www.newsis.com/view/NISX20261129_0003887837) | news | 3/3 · 1,206 | 3/3 · 1,206 | 3/3 · 1,369 | fail | 3/3 · 1,284 | fail | 3/3 |
| [정책브리핑](https://www.korea.kr/news/policyNewsView.do?newsId=148976706) | gov | 3/3 · 3,494 | 3/3 · 3,494 | 3/3 · 4,070 | 3/3 · 4,291 | 3/3 · 3,387 | 3/3 · 3,469 | 3/3 |
| [나무위키 김치 (not scored)](https://namu.wiki/w/%EA%B9%80%EC%B9%98) | wiki | fail | fail | fail | 0/3 · 452 | fail | 0/3 · 353 | fail |
| [나무위키 한글 (not scored)](https://namu.wiki/w/%ED%95%9C%EA%B8%80) | wiki | fail | fail | fail | 0/3 · 452 | fail | 0/3 · 353 | fail |
| [위키백과 김치](https://ko.wikipedia.org/wiki/%EA%B9%80%EC%B9%98) | wiki | 3/3 · 11,371 | 3/3 · 11,371 | 2/3 · 41,427 | 2/3 · 54,397 | 3/3 · 12,038 | 3/3 · 11,815 | 3/3 |
| [위키백과 서울](https://ko.wikipedia.org/wiki/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C) | wiki | 3/3 · 121,261 | 3/3 · 121,261 | 2/3 · 271,187 | 2/3 · 509,337 | 2/3 · 142,595 | 3/3 · 122,217 | 1/3 |
| [위키백과 세종](https://ko.wikipedia.org/wiki/%EC%84%B8%EC%A2%85) | wiki | 3/3 · 35,498 | 3/3 · 35,498 | 2/3 · 77,286 | 2/3 · 105,839 | 3/3 · 36,565 | 3/3 · 34,395 | 3/3 |
| [MDN 한국어](https://developer.mozilla.org/ko/docs/Web/JavaScript/Guide/Introduction) | docs | 3/3 · 6,123 | 3/3 · 6,123 | 3/3 · 7,657 | 3/3 · 75,360 | 3/3 · 6,074 | 3/3 · 24,235 | 3/3 |
| [위키독스 (not scored)](https://wikidocs.net/4319) | docs | fail | fail | fail | 0/3 · 448 | fail | 0/3 · 356 | fail |
| [우아한형제들](https://techblog.woowahan.com/21584/) | tech | 3/3 · 2,495 | 3/3 · 2,495 | 3/3 · 2,971 | 0/3 · 182 | 3/3 · 2,439 | 0/3 · 146 | 3/3 |
| [카카오](https://tech.kakao.com/posts/850) | tech | 3/3 · 2,142 | 3/3 · 2,142 | 0/3 · 163 | 3/3 · 2,429 | 0/3 · 149 | 3/3 · 2,131 | fail |
| [컬리](https://helloworld.kurly.com/blog/web-e2e-coverage-map) | tech | 3/3 · 12,413 | 3/3 · 12,413 | 3/3 · 12,659 | 3/3 · 13,178 | 3/3 · 12,191 | 3/3 · 12,434 | 2/3 |
| [루리웹](https://bbs.ruliweb.com/news/board/1001/read/2367257) | community | 3/3 · 1,003 | 3/3 · 1,003 | 3/3 · 1,457 | 3/3 · 33,002 | 3/3 · 900 | 3/3 · 9,705 | 3/3 |
| [노컷뉴스](https://www.nocutnews.co.kr/news/6613989) | news | 3/3 · 3,075 | 3/3 · 3,075 | 3/3 · 3,591 | 3/3 · 36,399 | 3/3 · 3,097 | 3/3 · 11,039 | 3/3 |
| [오마이뉴스](https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0003289017) | news | 3/3 · 6,794 | 3/3 · 6,794 | 3/3 · 7,638 | 3/3 · 7,934 | 3/3 · 6,685 | 3/3 · 6,778 | 3/3 |
| [파이썬 문서 2](https://docs.python.org/ko/3/tutorial/controlflow.html) | docs | 3/3 · 27,473 | 3/3 · 27,473 | 3/3 · 31,909 | 3/3 · 34,344 | 3/3 · 28,387 | 3/3 · 27,872 | 3/3 |
| [쇼핑몰 카테고리](https://andar.co.kr/product/list.html?cate_no=5704) | shop | 2/3 · 3,365 | 2/3 · 3,365 | 2/3 · 36,240 | 2/3 · 35,681 | 2/3 · 27,602 | 2/3 · 16,813 | 3/3 |
| [채용 (목록 링크)](https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=55137080&view_type=list) | jobs | 3/3 · 13,902 | 0/3 · 576 | 0/3 · 475 | 0/3 · 13,860 | 0/3 · 475 | 0/3 · 4,840 | fail |
| [채용 (SPA)](https://careers.lg.com/apply/detail?id=1002445) | jobs | 3/3 · 3,841 | 3/3 · 3,841 | fail | 3/3 · 4,973 | fail | 3/3 · 3,951 | fail |
| [위키백과 한글](https://ko.wikipedia.org/wiki/%ED%95%9C%EA%B8%80) | wiki | 3/3 · 39,437 | 3/3 · 39,437 | 2/3 · 69,302 | 2/3 · 92,181 | 3/3 · 41,246 | 3/3 · 38,666 | 3/3 |
| [머니투데이](https://www.mt.co.kr/finance/2026/11/30/2026112919430376788) | news | 3/3 · 2,005 | 3/3 · 2,005 | 3/3 · 2,154 | 3/3 · 21,030 | 3/3 · 1,883 | 3/3 · 6,515 | 3/3 |
| [서울경제](https://www.sedaily.com/article/20120353) | news | 3/3 · 2,469 | 3/3 · 2,469 | 3/3 · 2,770 | 3/3 · 34,399 | 3/3 · 2,508 | 3/3 · 12,228 | 3/3 |
| [아시아경제](https://www.asiae.co.kr/article/2026112515162403700) | news | 3/3 · 4,336 | 3/3 · 4,336 | 3/3 · 5,143 | 3/3 · 37,046 | 3/3 · 4,263 | 3/3 · 13,638 | 3/3 |
| [파이썬 문서](https://docs.python.org/ko/3/tutorial/introduction.html) | docs | 3/3 · 12,225 | 3/3 · 12,225 | 3/3 · 13,553 | 3/3 · 14,046 | 3/3 · 12,300 | 3/3 · 11,747 | 3/3 |
| [세계일보](https://www.segye.com/newsView/20261129510697) | news | 3/3 · 2,902 | 3/3 · 2,902 | 3/3 · 3,214 | 3/3 · 24,821 | 3/3 · 2,816 | 3/3 · 7,873 | 3/3 |
| [연합뉴스 경제](https://www.yna.co.kr/view/AKR20261130034500063) | news | 3/3 · 1,011 | 3/3 · 1,011 | 3/3 · 1,186 | 3/3 · 62,591 | 3/3 · 911 | 3/3 · 11,553 | fail |
| [위키백과 대한민국](https://ko.wikipedia.org/wiki/%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD) | wiki | 3/3 · 68,607 | 3/3 · 68,607 | 3/3 · 187,783 | 3/3 · 68,941 | 3/3 · 72,476 | 3/3 · 68,632 | 3/3 |
| [위키백과 이순신](https://ko.wikipedia.org/wiki/%EC%9D%B4%EC%88%9C%EC%8B%A0) | wiki | 3/3 · 34,318 | 3/3 · 34,318 | 3/3 · 87,051 | 3/3 · 115,706 | 3/3 · 35,656 | 3/3 · 34,895 | 3/3 |
| [파이썬 문서 3](https://docs.python.org/ko/3/tutorial/datastructures.html) | docs | 3/3 · 20,033 | 3/3 · 20,033 | 3/3 · 22,558 | 3/3 · 24,026 | 3/3 · 19,981 | 3/3 · 19,443 | 3/3 |
| [MDN 한국어 Array](https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Global_Objects/Array) | docs | 3/3 · 21,488 | 3/3 · 21,488 | 3/3 · 37,402 | 3/3 · 43,175 | 3/3 · 22,403 | 3/3 · 13,965 | 3/3 |
| [위키백과 부산](https://ko.wikipedia.org/wiki/%EB%B6%80%EC%82%B0%EA%B4%91%EC%97%AD%EC%8B%9C) | wiki | 3/3 · 36,924 | 3/3 · 36,924 | 2/3 · 167,308 | 2/3 · 225,130 | 3/3 · 36,292 | 3/3 · 36,245 | 3/3 |
| [위키백과 훈민정음](https://ko.wikipedia.org/wiki/%ED%9B%88%EB%AF%BC%EC%A0%95%EC%9D%8C) | wiki | 3/3 · 14,126 | 3/3 · 14,126 | 3/3 · 27,096 | 3/3 · 37,687 | 3/3 · 14,852 | 3/3 · 13,974 | 3/3 |
| [위키백과 조선](https://ko.wikipedia.org/wiki/%EC%A1%B0%EC%84%A0) | wiki | 3/3 · 35,327 | 3/3 · 35,327 | 0/3 · 94,437 | 0/3 · 139,139 | 1/3 · 38,322 | 3/3 · 35,289 | 1/3 |
| [파이썬 문서 모듈](https://docs.python.org/ko/3/tutorial/modules.html) | docs | 3/3 · 16,139 | 3/3 · 16,139 | 3/3 · 18,682 | 3/3 · 19,834 | 3/3 · 16,529 | 3/3 · 16,259 | 3/3 |
| [MDN 한국어 Promise](https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Global_Objects/Promise) | docs | 3/3 · 14,401 | 3/3 · 14,401 | 3/3 · 19,395 | 3/3 · 15,588 | 3/3 · 15,773 | 3/3 · 8,355 | 3/3 |

Cells: facts found · output characters.
