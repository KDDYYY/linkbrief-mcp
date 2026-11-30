# Benchmark: 50 Korean web pages

Answer facts built 2026-11-30 from what Chrome shows on each page (`bench/build.mjs`); run 2026-11-30 with `node bench/run.mjs`.
Each page has 3 facts: short pieces of its main text, spread over the article (a few were picked by hand where the automatic pick landed in comments or a preview of another article). A tool scores a fact when the piece is in its output, ignoring spaces and Markdown formatting.

Not scored (no tool found any fact): 매일경제 (linkbrief 8319 chars, readability 9517 chars, jina 9590 chars, webfetch failed); 나무위키 김치 (linkbrief failed, readability failed, jina 452 chars, webfetch failed); 나무위키 한글 (linkbrief failed, readability failed, jina 452 chars, webfetch failed); 위키독스 (linkbrief failed, readability failed, jina 448 chars, webfetch failed). Usually the site showed a bot check to every request from the test machine, or all extractors took the same wrong block.

| Tool | Facts found | Pages with every fact | Failed pages | Median output (chars) | Total output (chars) | Median time |
|---|---:|---:|---:|---:|---:|---:|
| linkbrief | **99%** | 49 / 50 | 0 | 4,261 | 649,015 | 0.3 s |
| readability | **84%** | 38 / 50 | 3 | 5,142 | 1,325,065 | 0.2 s |
| jina | **87%** | 40 / 50 | 1 | 28,100 | 2,574,406 | 0.7 s |
| webfetch | **71%** | 33 / 50 | 12 | — | — | — |
| raw HTML | — | — | — | 149,209 | 13,553,061 | — |

Without the 4 pages linkbrief was fixed for during its development (카카오, 쇼핑몰 카테고리, 채용 (목록 링크), 채용 (SPA)), facts found over 46 pages: linkbrief 99%, readability 89%, jina 88%, webfetch 75%.

Characters, not tokens: Korean text costs roughly one token per 1–2 characters depending on the model's tokenizer.

webfetch is Claude Code's built-in WebFetch, run through Claude Code (it cannot be scripted): one call per page asking whether the page contains each fact and for the sentence that holds it; a fact counts only when that sentence contains it. It returns a model's answer rather than the page, so it has no output size, and on long pages it passes on only the first part word for word and summarizes the rest. Raw answers: `bench/webfetch.json`.

## Per page

| Page | Category | linkbrief | readability | jina | webfetch |
|---|---|---:|---:|---:|---:|
| [네이버 블로그](https://m.blog.naver.com/naverofficial/224491681766) | blog | 3/3 · 5,256 | 3/3 · 6,452 | 3/3 · 6,797 | fail |
| [티스토리](https://notice.tistory.com/2709) | blog | 2/3 · 1,770 | 2/3 · 1,721 | 3/3 · 18,605 | 2/3 |
| [벨로그](https://velog.io/@velopert/veltrends-dev-review) | blog | 3/3 · 16,314 | 3/3 · 18,242 | 3/3 · 18,084 | 2/3 |
| [브런치](https://brunch.co.kr/@brunch/434) | blog | 3/3 · 1,387 | fail | 3/3 · 2,047 | 3/3 |
| [네이버 뉴스](https://n.news.naver.com/article/022/0004178338) | news | 3/3 · 575 | 3/3 · 494 | 3/3 · 42,094 | fail |
| [다음 뉴스](https://v.daum.net/v/20261126154125458) | news | 3/3 · 3,759 | 3/3 · 4,647 | 3/3 · 4,810 | 3/3 |
| [연합뉴스](https://www.yna.co.kr/view/AKR20261129054900004) | news | 3/3 · 2,862 | 3/3 · 3,329 | 3/3 · 66,232 | fail |
| [한겨레](https://www.hani.co.kr/arti/society/rights/1289665.html) | news | 3/3 · 3,932 | 3/3 · 4,235 | 3/3 · 31,440 | fail |
| [경향신문](https://www.khan.co.kr/article/202611300600071) | news | 3/3 · 5,666 | 3/3 · 6,707 | 3/3 · 41,903 | 3/3 |
| [중앙일보](https://www.joongang.co.kr/article/25483004) | news | 3/3 · 2,848 | 3/3 · 3,091 | 0/3 · 412 | fail |
| [동아일보](https://www.donga.com/news/Society/article/all/20261130/135111676/2) | news | 3/3 · 3,176 | 3/3 · 3,257 | 3/3 · 38,001 | fail |
| [조선일보](https://www.chosun.com/special/announcement/2026/04/21/ZB3FWAUEIFAD3L5HVL4MJDFQUA/) | news | 3/3 · 2,176 | fail | 3/3 · 28,100 | fail |
| [KBS](https://news.kbs.co.kr/news/pc/view/view.do?ncd=8725544) | news | 3/3 · 3,074 | 3/3 · 999 | 3/3 · 30,840 | fail |
| [SBS](https://news.sbs.co.kr/news/endPage.do?news_id=N1008869351) | news | 3/3 · 603 | 3/3 · 484 | 3/3 · 26,932 | 3/3 |
| [YTN](https://www.ytn.co.kr/_ln/0103_202611271247164055) | news | 3/3 · 1,041 | 3/3 · 934 | 3/3 · 24,468 | 3/3 |
| [매일경제 (not scored)](https://www.mk.co.kr/news/realestate/11937136) | news | 0/3 · 8,319 | 0/3 · 9,517 | 0/3 · 9,590 | fail |
| [전자신문](https://www.etnews.com/20261127000284) | news | 3/3 · 1,858 | 3/3 · 2,253 | 3/3 · 24,559 | 3/3 |
| [ZDNet Korea](https://zdnet.co.kr/view/?no=20261129143409) | news | 3/3 · 5,698 | 3/3 · 5,874 | 3/3 · 6,078 | 3/3 |
| [블로터](https://www.bloter.net/news/articleView.html?idxno=679963) | news | 3/3 · 4,217 | 3/3 · 4,168 | 3/3 · 4,313 | 3/3 |
| [뉴시스](https://www.newsis.com/view/NISX20261129_0003887837) | news | 3/3 · 1,206 | 3/3 · 1,369 | fail | 3/3 |
| [정책브리핑](https://www.korea.kr/news/policyNewsView.do?newsId=148976706) | gov | 3/3 · 3,502 | 3/3 · 4,070 | 3/3 · 4,291 | 3/3 |
| [나무위키 김치 (not scored)](https://namu.wiki/w/%EA%B9%80%EC%B9%98) | wiki | fail | fail | 0/3 · 452 | fail |
| [나무위키 한글 (not scored)](https://namu.wiki/w/%ED%95%9C%EA%B8%80) | wiki | fail | fail | 0/3 · 452 | fail |
| [위키백과 김치](https://ko.wikipedia.org/wiki/%EA%B9%80%EC%B9%98) | wiki | 3/3 · 11,449 | 2/3 · 41,427 | 2/3 · 54,397 | 3/3 |
| [위키백과 서울](https://ko.wikipedia.org/wiki/%EC%84%9C%EC%9A%B8%ED%8A%B9%EB%B3%84%EC%8B%9C) | wiki | 3/3 · 121,390 | 2/3 · 271,187 | 2/3 · 509,337 | 1/3 |
| [위키백과 세종](https://ko.wikipedia.org/wiki/%EC%84%B8%EC%A2%85) | wiki | 3/3 · 35,510 | 2/3 · 77,286 | 2/3 · 106,052 | 3/3 |
| [MDN 한국어](https://developer.mozilla.org/ko/docs/Web/JavaScript/Guide/Introduction) | docs | 3/3 · 6,123 | 3/3 · 7,657 | 3/3 · 75,201 | 3/3 |
| [위키독스 (not scored)](https://wikidocs.net/4319) | docs | fail | fail | 0/3 · 448 | fail |
| [우아한형제들](https://techblog.woowahan.com/21584/) | tech | 3/3 · 2,495 | 3/3 · 2,971 | 0/3 · 182 | 3/3 |
| [카카오](https://tech.kakao.com/posts/850) | tech | 3/3 · 2,142 | 0/3 · 163 | 3/3 · 2,429 | fail |
| [컬리](https://helloworld.kurly.com/blog/web-e2e-coverage-map) | tech | 3/3 · 12,413 | 3/3 · 12,659 | 3/3 · 13,178 | 2/3 |
| [루리웹](https://bbs.ruliweb.com/news/board/1001/read/2367257) | community | 3/3 · 1,003 | 3/3 · 1,457 | 3/3 · 31,945 | 3/3 |
| [노컷뉴스](https://www.nocutnews.co.kr/news/6613989) | news | 3/3 · 3,084 | 3/3 · 3,591 | 3/3 · 36,287 | 3/3 |
| [오마이뉴스](https://www.ohmynews.com/NWS_Web/View/at_pg.aspx?CNTN_CD=A0003289017) | news | 3/3 · 6,794 | 3/3 · 7,638 | 3/3 · 7,934 | 3/3 |
| [파이썬 문서 2](https://docs.python.org/ko/3/tutorial/controlflow.html) | docs | 3/3 · 27,496 | 3/3 · 31,909 | 3/3 · 34,391 | 3/3 |
| [쇼핑몰 카테고리](https://andar.co.kr/product/list.html?cate_no=5704) | shop | 3/3 · 4,261 | 3/3 · 35,271 | 3/3 · 75,140 | 3/3 |
| [채용 (목록 링크)](https://www.saramin.co.kr/zf_user/jobs/relay/view?rec_idx=55137080&view_type=list) | jobs | 3/3 · 14,226 | 0/3 · 482 | 0/3 · 14,253 | fail |
| [채용 (SPA)](https://careers.lg.com/apply/detail?id=1002445) | jobs | 3/3 · 3,841 | fail | 3/3 · 4,973 | fail |
| [위키백과 한글](https://ko.wikipedia.org/wiki/%ED%95%9C%EA%B8%80) | wiki | 3/3 · 39,437 | 2/3 · 69,302 | 2/3 · 92,181 | 3/3 |
| [머니투데이](https://www.mt.co.kr/finance/2026/11/30/2026112919430376788) | news | 3/3 · 2,013 | 3/3 · 2,162 | 3/3 · 20,920 | 3/3 |
| [서울경제](https://www.sedaily.com/article/20120353) | news | 3/3 · 2,469 | 3/3 · 2,770 | 3/3 · 34,019 | 3/3 |
| [아시아경제](https://www.asiae.co.kr/article/2026112515162403700) | news | 3/3 · 4,355 | 3/3 · 5,142 | 3/3 · 46,029 | 3/3 |
| [파이썬 문서](https://docs.python.org/ko/3/tutorial/introduction.html) | docs | 3/3 · 12,230 | 3/3 · 13,553 | 3/3 · 14,093 | 3/3 |
| [세계일보](https://www.segye.com/newsView/20261129510697) | news | 3/3 · 2,902 | 3/3 · 3,214 | 3/3 · 24,656 | 3/3 |
| [연합뉴스 경제](https://www.yna.co.kr/view/AKR20261130034500063) | news | 3/3 · 1,011 | 3/3 · 1,186 | 3/3 · 61,745 | fail |
| [위키백과 대한민국](https://ko.wikipedia.org/wiki/%EB%8C%80%ED%95%9C%EB%AF%BC%EA%B5%AD) | wiki | 3/3 · 68,607 | 3/3 · 187,783 | 3/3 · 274,679 | 3/3 |
| [위키백과 이순신](https://ko.wikipedia.org/wiki/%EC%9D%B4%EC%88%9C%EC%8B%A0) | wiki | 3/3 · 34,318 | 3/3 · 87,051 | 3/3 · 115,706 | 3/3 |
| [파이썬 문서 3](https://docs.python.org/ko/3/tutorial/datastructures.html) | docs | 3/3 · 20,046 | 3/3 · 22,558 | 3/3 · 24,073 | 3/3 |
| [MDN 한국어 Array](https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Global_Objects/Array) | docs | 3/3 · 21,488 | 3/3 · 37,402 | 3/3 · 43,222 | 3/3 |
| [위키백과 부산](https://ko.wikipedia.org/wiki/%EB%B6%80%EC%82%B0%EA%B4%91%EC%97%AD%EC%8B%9C) | wiki | 3/3 · 36,987 | 2/3 · 167,308 | 2/3 · 225,130 | 3/3 |
| [위키백과 훈민정음](https://ko.wikipedia.org/wiki/%ED%9B%88%EB%AF%BC%EC%A0%95%EC%9D%8C) | wiki | 3/3 · 14,129 | 3/3 · 27,096 | 3/3 · 37,687 | 3/3 |
| [위키백과 조선](https://ko.wikipedia.org/wiki/%EC%A1%B0%EC%84%A0) | wiki | 3/3 · 35,327 | 0/3 · 94,437 | 0/3 · 139,139 | 1/3 |
| [파이썬 문서 모듈](https://docs.python.org/ko/3/tutorial/modules.html) | docs | 3/3 · 16,148 | 3/3 · 18,682 | 3/3 · 19,834 | 3/3 |
| [MDN 한국어 Promise](https://developer.mozilla.org/ko/docs/Web/JavaScript/Reference/Global_Objects/Promise) | docs | 3/3 · 14,401 | 3/3 · 19,395 | 3/3 · 15,588 | 3/3 |

Cells: facts found · output characters.
