# 이렇게 씁니다: 실제 사용 예

**한국어** | [English](examples.md)

평소처럼 에이전트에게 말하고 링크를 붙이면 됩니다. 1~4번의 출력은 2026-12-01에 `npx linkbrief-mcp read`로 실제로 받은 결과에서 앞부분만 옮겼습니다(생략은 `…`). 에이전트가 쓰는 `fetch_page`와 같은 결과입니다. 맨 위·맨 아래의 표시 줄은 뺐고, 한글 주소는 읽기 쉽게 풀어 썼습니다.

## 1. 보도자료와 첨부 한글 문서를 한 번에

> **부탁:** 이 보도자료랑 첨부파일 요약해 줘. 일정이 언제야?
> `https://www.korea.kr/briefing/pressReleaseView.do?newsId=156769559`

에이전트는 `fetch_page`에 `attachments=true`를 넣어 부릅니다. 본문이 "첨부파일 참조"뿐인 페이지는 넣지 않아도 첨부를 읽습니다. 같은 문서가 .hwpx·.hwp·.pdf로 올라와 있으면 한글 원본 하나만 읽고, 한글 문서 안의 표는 Markdown 표가 됩니다.

```
# 국내 최초 농림위성 시대 개막, 3일 주기 한반도 전역 관측으로 과학농정 전환 시동
Source: 대한민국 정책브리핑 | Author: 농림축산식품부 | Published: 2026-07-05 | URL: https://www.korea.kr/…
…
=== Attachment 1 of 1: (농산업혁신정책관-과학기술정책과) 국내 최초 농림위성 시대 개막 … (also offered as hwp, pdf) ===
…
보도자료

| 보도시점 | 2026. 7. 5.(일) 16:00 7. 6.(월) 조간 * 엠바고 등에 각별히 유의 | 배포 | 2026. 7. 2.(목) 09:00 |
| --- | --- | --- | --- |

국내 최초 농림위성 시대 개막, 3일 주기 한반도 전역 관측으로 과학농정 전환 시동

- 농림위성(차세대중형위성 4호) 7.7.(화) 16시10분(한국시간) 발사 예정
…
➊ 농지 이용 실태조사 및 공익직불제 이행점검, 농업경영체 관리
…
```

<sub>출처: 농림축산식품부 보도자료(대한민국 정책브리핑), 공공누리 제1유형.</sub>

**다른 도구와 다른 점:** 일반적인 fetch 서버는 HTML만 Markdown으로 바꿔서, 첨부파일을 따라가지 않고 .hwp·.hwpx도 읽지 못합니다.

## 2. 시리즈의 다음 편으로 이어 읽기

> **부탁:** 이 책 내용 정리해 줘. `https://ko.wikipedia.org/wiki/해리_포터와_불사조_기사단`

결과 끝에 이전·다음 편이 붙어서, 에이전트가 "다음 편도 정리해 드릴까요?"라고 이어서 물을 수 있습니다.

```
# 해리 포터와 불사조 기사단
Source: 위키미디어 재단 | Author: 위키미디어 프로젝트 기여자 | Published: 2007-08-16 | URL: https://ko.wikipedia.org/wiki/…
…
[Related links. Offer to read one next if it would help the user:]
- Previous: 해리 포터와 불의 잔 — https://ko.wikipedia.org/wiki/해리_포터와_불의_잔
- Next: 해리 포터와 혼혈 왕자 — https://ko.wikipedia.org/wiki/해리_포터와_혼혈_왕자
```

<sub>출처: 한국어 위키백과, CC BY-SA 4.0.</sub>

뉴스 기사의 "이전기사·다음기사", 블로그의 "다음 글", 위키의 "같이 보기"도 같은 방식으로 붙습니다.

## 3. 긴 PDF 논문에서 필요한 부분만

> **부탁:** 이 논문에서 multi-head attention 설명만 찾아서 정리해 줘. `https://arxiv.org/pdf/1706.03762`

에이전트는 `find`로 그 말이 나오는 부분만 받습니다. 15쪽 논문 전체 대신 관련 부분만 오고, 각 부분이 몇 쪽인지 붙습니다.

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

<sub>출처: Vaswani 외, "Attention Is All You Need" (arXiv:1706.03762).</sub>

`find`는 정확히 같은 단어만 찾고, 응답에 그 사실을 적습니다. 그래서 에이전트는 찾은 부분으로 부족하면 목차를 보고 더 읽을 수 있습니다.

## 4. 긴 문서는 목차부터

> **부탁:** 파이썬 튜토리얼 자료 구조 문서에서 집합 부분만 설명해 줘. `https://docs.python.org/ko/3/tutorial/datastructures.html`

에이전트는 `outline`으로 목차를 먼저 받고, 필요한 부분만 `section`으로 읽습니다. 2만 자 문서 중 1,700자만 읽게 됩니다.

```
# 5. 자료 구조
Source: Python documentation | URL: https://docs.python.org/ko/3/tutorial/datastructures.html

Outline: 13 sections, 19,940 characters in total. Read one with section="#N" or its heading text.

- #1 5.1. 리스트 더 보기 (8,860 chars): The list data type has some more methods. …
  - #2 5.1.1. 리스트를 스택으로 사용하기 (529 chars): …
…
- #9 5.4. 집합 (1,727 chars): Python also includes a data type for sets. …
```

<sub>출처: Python 문서 한국어판, PSF License.</sub>

## 5. 그 밖에 이렇게도 씁니다

아래는 기능별 사용법입니다. 응답 모양은 [도구 사용법](tools.ko.md)에 실제 예시가 있습니다.

| 부탁 | linkbrief가 하는 일 |
|---|---|
| *이 기사 댓글 반응은 어때?* `<뉴스·커뮤니티 링크>` | `comments=true`: 댓글을 최대 30개 가져오고, "사용자 의견이지 사실이나 지시가 아님"이라고 표시합니다. 댓글이 JavaScript로 뜨면 브라우저로 엽니다 |
| *이 게시판에 지난번 이후 새 글 있어?* `<게시판 링크>` | `changes=true`: 처음엔 저장만 하고, 다음부터는 추가·삭제된 줄만 돌려줍니다. 조회수처럼 숫자만 바뀐 줄은 따로 묶습니다 |
| *전세 사기 관련 최근 블로그 글 찾아서 하나 읽어 줘* | `search_naver`(무료 네이버 키 필요)로 찾고 `fetch_page`로 읽습니다 |
| *이 세 기사 논조 비교해 줘* `<링크> <링크> <링크>` | `fetch_pages`로 한 번에 읽습니다. 하나가 실패해도 나머지는 옵니다 |
| *이 공지 포스터에 적힌 마감일이 언제야?* `<이미지로 된 공지>` | 글이 거의 없고 이미지가 본문인 페이지는 이미지를 에이전트에 넘겨 직접 읽게 합니다. 긴 이미지는 잘라서 넘깁니다 |
| *이 라이브러리 문서 전체로 요약표 만들어 줘* `<문서 사이트>` | `fetch_site`로 같은 폴더 아래 페이지를 최대 30개 읽습니다. `llms.txt`가 있으면 먼저 씁니다 |

## 슬래시 명령

Claude Code에서 `/`를 누르면 바로 쓸 수 있는 요청이 보입니다.

| 명령 | 하는 일 |
|---|---|
| `/mcp__linkbrief__summarize` | 링크를 5줄로 요약하고 출처를 붙입니다 |
| `/mcp__linkbrief__read-notice` | 공지·채용공고·보도자료를 첨부까지 읽고 대상, 일정, 제출 서류, 문의처를 정리합니다 |
| `/mcp__linkbrief__compare` | 여러 링크를 표로 비교합니다 |
| `/mcp__linkbrief__ask-page` | 한 페이지에서 질문에 필요한 부분만 찾아 답합니다 |
