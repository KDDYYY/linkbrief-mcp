// Live check against real sites through the MCP server (needs internet; not part of `npm test`).
// Usage: npm run check:live [-- <url> ...]
// LIVE_MIN_OK=0.8 exits with 1 when fewer than 80% of the pages are read (the weekly CI run). A site's AI
// opt-out is the site's choice, not a failure, and neither is a page listed as refused below. In GitHub Actions a
// summary table goes to the job summary, and each failure becomes an annotation (readable without signing in).
import { appendFileSync, readFileSync } from "node:fs";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";
import { fileURLToPath } from "node:url";

const DEFAULT_URLS = [
  // Korean portals and blogs (official or operator accounts, not private individuals)
  "https://blog.naver.com/naverofficial/224491681766",
  "https://n.news.naver.com/article/022/0004178338",
  "https://v.daum.net/v/20261126154125458",
  "https://notice.tistory.com/2709",
  "https://brunch.co.kr/",
  "https://velog.io/@velopert/veltrends-dev-review",
  // PDFs
  "https://arxiv.org/pdf/1706.03762",
  "https://www.kcue.or.kr/_upload/high/2026/03/27/application_642e302e6e463874a6d1db2a6734851d.pdf",
  // Developer sites read through their public APIs
  "https://github.com/nodejs/node/issues/1",
  "https://github.com/modelcontextprotocol/servers/blob/main/README.md",
  "https://stackoverflow.com/questions/11227809",
  "https://news.ycombinator.com/item?id=8863",
  "https://arxiv.org/abs/1706.03762",
  // Markdown served for language models (llms.txt and .md docs)
  "https://docs.stripe.com/llms.txt",
  "https://docs.stripe.com/testing-use-cases.md",
  // Office documents
  "https://calibre-ebook.com/downloads/demos/demo.docx",
  "https://go.microsoft.com/fwlink/?LinkID=521962",
  // Global sites
  "https://github.com/modelcontextprotocol/servers",
  "https://developer.mozilla.org/en-US/docs/Web/JavaScript",
  "https://news.ycombinator.com/",
  "https://www3.nhk.or.jp/news/",
  // Google
  "https://blog.google/",
  // Other languages (UTF-8). One Wikipedia only: it answers GitHub's shared addresses with HTTP 429 after the first page.
  "https://en.wikipedia.org/wiki/Kimchi",
  "https://www.bbc.com/news",
  "https://developer.mozilla.org/fr/docs/Web/JavaScript",
  "https://www.lemonde.fr/",
  "https://www.bbc.com/thai",
  "https://www.thairath.co.th/",
  "https://vnexpress.net/",
  // Legacy charsets
  "https://www.aozora.gr.jp/cards/000148/files/752_14964.html", // Shift_JIS
  "http://www.people.com.cn/", // GB2312/GBK
];

// Refused by the site (bot check) or by linkbrief: these must fail, with a clear message, and are not counted.
const REFUSED = ["https://namu.wiki/w/%EA%B9%80%EC%B9%98", "https://medium.com/", "https://www.reddit.com/r/ClaudeAI/", "https://www.google.com/search?q=kimchi"];

const SCRIPTS = { Hangul: /\p{Script=Hangul}/gu, Latin: /\p{Script=Latin}/gu, Han: /\p{Script=Han}/gu, Kana: /[\p{Script=Hiragana}\p{Script=Katakana}]/gu, Thai: /\p{Script=Thai}/gu };

// --korean: the Korean benchmark pages (bench/sites*.json) instead, best run from a PC in Korea: GitHub's
// runners are abroad and some Korean sites refuse them.
const korean = process.argv.includes("--korean");
const args = process.argv.slice(2).filter((a) => a !== "--korean");
const benchUrls = () => ["sites.json", "sites-holdout.json"].flatMap((f) => JSON.parse(readFileSync(new URL(`../bench/${f}`, import.meta.url), "utf8")).sites.map((x) => x.url));
const urls = args.length ? args : korean ? benchUrls() : DEFAULT_URLS;
// Identifies as Claude (most users run linkbrief from Claude): AI opt-out rules for Claude-User apply, as they would for them.
const client = new Client({ name: "live-check-claude", version: "0" });
await client.connect(new StdioClientTransport({ command: process.execPath, args: [fileURLToPath(new URL("../server.mjs", import.meta.url))] }));

let failed = 0;
let optedOut = 0;
const rows = [];
for (const url of urls) {
  const started = Date.now();
  const r = await client.callTool({ name: "fetch_page", arguments: { url, max_length: 100000 } });
  const text = r.content[0].text;
  const secs = ((Date.now() - started) / 1000).toFixed(1);
  if (r.isError && /asks AI assistants not to read/.test(text)) {
    optedOut++;
    rows.push(`| ${url} | AI opt-out | ${secs}s |`);
    console.log(`SKIP ${url} (${secs}s) site opts out of AI assistants`);
    continue;
  }
  if (r.isError) {
    failed++;
    if (process.env.GITHUB_ACTIONS) console.log(`::warning title=Not read::${url} ${text.split("\n")[0].slice(0, 300)}`);
    rows.push(`| ${url} | **failed**: ${text.split("\n")[0].replace(/\|/g, "/").slice(0, 160)} | ${secs}s |`);
    console.log(`FAIL ${url} (${secs}s)\n     ${text}`);
    continue;
  }
  const body = text.replace(/^\[Fetched web content [^\n]*\n\n/, ""); // the preview shows the page, not the marker
  const scripts = Object.entries(SCRIPTS).map(([k, re]) => [k, (body.match(re) || []).length]).filter(([, n]) => n > 50).map(([k]) => k);
  const broken = (body.match(/�/g) || []).length;
  rows.push(`| ${url} | ${broken ? `${broken} broken chars` : "ok"}, ${body.length} chars | ${secs}s |`);
  console.log(`${broken ? "WARN" : "OK  "} ${url} (${secs}s) ${body.length} chars, scripts: ${scripts.join("+") || "-"}${broken ? `, ${broken} broken chars` : ""}`);
  console.log(`     ${body.slice(0, 160).replace(/\s+/g, " ")}`);
}
if (!args.length && !korean) {
  // fetch_pages: several links in one call, one of them failing
  const multi = ["https://docs.stripe.com/testing-use-cases.md", "https://developer.mozilla.org/en-US/docs/Web/JavaScript", "https://www.google.com/search?q=x"];
  const r = await client.callTool({ name: "fetch_pages", arguments: { urls: multi, max_length_per_page: 2000 } });
  const sections = r.content[0].text.split(/^=== Page \d+ of \d+ ===$/m).slice(1); // [0] is the fetched-content marker
  const ok = sections.filter((s) => !s.includes("[Failed:")).length;
  const good = ok === 2 && !r.isError;
  if (!good) failed++;
  for (const url of REFUSED) {
    const refused = await client.callTool({ name: "fetch_page", arguments: { url } });
    console.log(`${refused.isError ? "refused, as expected" : "READ, no longer refused"}: ${url} ${refused.isError ? refused.content[0].text.split("\n")[0].slice(0, 120) : ""}`);
  }
  rows.push(`| fetch_pages (3 links, 1 must fail) | ${good ? "ok" : "**failed**"} | |`);
  console.log(`\n${ok === 2 && !r.isError ? "OK  " : "FAIL"} fetch_pages: ${sections.length} sections, ${ok} fetched, ${sections.length - ok} failed as expected`);
}
await client.close();
const checked = urls.length - optedOut;
const read = checked - failed;
console.log(`\n${read}/${checked} fetched${optedOut ? `, ${optedOut} skipped (AI opt-out)` : ""}`);
if (process.env.GITHUB_STEP_SUMMARY) {
  appendFileSync(process.env.GITHUB_STEP_SUMMARY, `## Live check: ${read}/${checked} read${optedOut ? `, ${optedOut} opted out of AI` : ""}\n\n| Page | Result | Time |\n|---|---|---|\n${rows.join("\n")}\n`);
}
const minOk = Number(process.env.LIVE_MIN_OK || 0);
if (minOk && read / checked < minOk) process.exitCode = 1;
