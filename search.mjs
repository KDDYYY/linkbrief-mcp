// Naver Search through Naver's official Open API (https://developers.naver.com/docs/serviceapi/search/blog/blog.md):
// blogs, news, cafe posts, 지식iN answers, web pages and documents, which general web search covers poorly.
// Needs a free application key: NAVER_CLIENT_ID and NAVER_CLIENT_SECRET (25,000 calls a day).
export const NAVER_TYPES = { blog: "blog", news: "news", cafe: "cafearticle", kin: "kin", web: "webkr", doc: "doc" };

export const naverKeys = () => (process.env.NAVER_CLIENT_ID && process.env.NAVER_CLIENT_SECRET
  ? { "X-Naver-Client-Id": process.env.NAVER_CLIENT_ID, "X-Naver-Client-Secret": process.env.NAVER_CLIENT_SECRET }
  : null);

// Results carry <b> marks around the matched words and HTML entities.
const clean = (s = "") => s.replace(/<\/?b>/g, "").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
const day = (s = "") => (/^\d{8}$/.test(s) ? `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}` : s ? new Date(s).toISOString().slice(0, 10) : "");

// getJson(url, headers) is page.mjs's (private-address guard, size cap); injectable for tests.
export async function naverSearch(query, { type = "blog", count = 10, sort = "sim" } = {}, getJson) {
  const keys = naverKeys();
  if (!keys) throw new Error("Naver search needs a free API key: set NAVER_CLIENT_ID and NAVER_CLIENT_SECRET (https://developers.naver.com/apps/#/register, choose \"검색\").");
  const url = `https://openapi.naver.com/v1/search/${NAVER_TYPES[type]}.json?${new URLSearchParams({ query, display: String(count), sort })}`;
  const data = await getJson(url, keys);
  if (data.errorMessage || !Array.isArray(data.items)) throw new Error(`Naver search failed: ${data.errorMessage || "unexpected response"}${data.errorCode ? ` (${data.errorCode})` : ""}`);
  return {
    total: data.total ?? data.items.length,
    items: data.items.map((it) => ({
      title: clean(it.title),
      url: it.originallink || it.link,
      source: clean(it.bloggername || it.cafename || ""),
      date: day(it.postdate || it.pubDate || ""),
      snippet: clean(it.description),
    })),
  };
}

export function formatResults(query, type, { total, items }) {
  if (!items.length) return `No Naver ${type} results for "${query}".`;
  const lines = items.map((it, i) => `${i + 1}. ${it.title}\n   ${[it.source, it.date].filter(Boolean).join(" · ")}${it.source || it.date ? " — " : ""}${it.url}\n   ${it.snippet}`);
  return `Naver ${type} search for "${query}": ${items.length} of about ${Number(total).toLocaleString("en")} results. Read one with fetch_page.\n\n${lines.join("\n")}`;
}
