// Compares ways of turning a Korean web page into text for an AI agent, on the pages in bench/sites.json.
// For each page it checks whether the 3 answer facts (taken from what Chrome shows; see build.mjs) are in the
// output, and measures output size and time. Writes bench/RESULTS.md and bench/results.json.
//   linkbrief    this repository (page.mjs), links off, browser fallback on as shipped
//   readability  what a typical fetch MCP server does: download, decode the charset, Mozilla Readability,
//                plain Markdown (the official fetch server works this way)
//   jina         Jina Reader (r.jina.ai), a free public URL-to-Markdown service; only public URLs are sent
//   raw HTML     size of the downloaded HTML, for reference
// Usage: node bench/run.mjs [--no-jina]   or   node bench/run.mjs --report (redraw RESULTS.md from results.json)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Readability } from "@mozilla/readability";
import { parseHTML } from "linkedom";
import TurndownService from "turndown";
import { fetchText } from "../page.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
const { built, sites } = JSON.parse(fs.readFileSync(path.join(dir, "sites.json"), "utf8"));
const useJina = !process.argv.includes("--no-jina");
const reportOnly = process.argv.includes("--report");
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";

// Formatting differences (spaces, Markdown escapes and emphasis, brackets, full-width forms) are not content.
const norm = (s) => s.normalize("NFKC").replace(/[\s\\*_#`>|[\]()]/g, "");

async function download(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, "Accept-Language": "ko-KR,ko;q=0.9" }, signal: AbortSignal.timeout(30000) });
  const bytes = Buffer.from(await res.arrayBuffer());
  const label = /charset=["']?([\w-]+)/i.exec(res.headers.get("content-type") || "")?.[1]
    || /<meta[^>]+charset=["']?([\w-]+)/i.exec(bytes.subarray(0, 4096).toString("latin1"))?.[1] || "utf-8";
  let decoder;
  try { decoder = new TextDecoder(label); } catch { decoder = new TextDecoder("utf-8"); }
  return { status: res.status, html: decoder.decode(bytes) };
}

const turndown = new TurndownService({ headingStyle: "atx" });
const tools = {
  async linkbrief(url) {
    return (await fetchText(url, { links: false })).text;
  },
  async readability(url) {
    const { status, html } = await download(url);
    if (status >= 400) throw new Error(`HTTP ${status}`);
    const article = new Readability(parseHTML(html).document).parse();
    if (!article?.content) throw new Error("no article found");
    return `# ${article.title}\n\n${turndown.turndown(article.content)}`;
  },
  async jina(url) {
    const res = await fetch(`https://r.jina.ai/${url}`, { headers: { Accept: "text/plain" }, signal: AbortSignal.timeout(60000) });
    const text = await res.text();
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${text.slice(0, 80)}`);
    return text;
  },
};
if (!useJina) delete tools.jina;

const saved = reportOnly ? JSON.parse(fs.readFileSync(path.join(dir, "results.json"), "utf8")) : null;
if (saved) for (const name of Object.keys(tools)) if (!(name in saved.rows[0].results)) delete tools[name];
const rows = saved ? saved.rows : [];
let lastJina = 0;
for (const site of saved ? [] : sites) {
  const row = { name: site.name, category: site.category, url: site.url, results: {} };
  try { row.rawChars = (await download(site.url)).html.length; } catch { row.rawChars = null; }
  for (const [name, run] of Object.entries(tools)) {
    if (name === "jina") { // free tier: 20 requests a minute
      const wait = lastJina + 3200 - Date.now();
      if (wait > 0) await new Promise((r) => setTimeout(r, wait));
      lastJina = Date.now();
    }
    const started = Date.now();
    try {
      const text = await run(site.url);
      const n = norm(text);
      const found = site.facts.filter((f) => n.includes(norm(f))).length;
      row.results[name] = { ok: true, found, of: site.facts.length, chars: text.length, ms: Date.now() - started };
    } catch (err) {
      row.results[name] = { ok: false, found: 0, of: site.facts.length, chars: 0, ms: Date.now() - started, error: err.message.slice(0, 120) };
    }
  }
  rows.push(row);
  console.log(`${site.name.padEnd(14)} ${Object.entries(row.results).map(([k, r]) => `${k} ${r.ok ? `${r.found}/${r.of} ${r.chars}` : "FAIL"}`).join("  ")}`);
}

// Pages where no tool found a single fact say nothing about which tool is better (the site refused automated
// requests, or every extractor took the same wrong block): they are listed and left out of the scores.
// Claude Code's WebFetch cannot be scripted: its results are gathered separately (bench/webfetch.json, one
// call per page asking for the sentence that holds each fact) and scored here with the same normalization.
// It returns a model's answer, not the page, so it has no output size.
const wfFile = path.join(dir, "webfetch.json");
if (fs.existsSync(wfFile)) {
  const wf = JSON.parse(fs.readFileSync(wfFile, "utf8")).pages;
  rows.forEach((row) => {
    const i = sites.findIndex((x) => x.url === row.url);
    const page = wf[i];
    if (!page) return;
    const facts = sites[i].facts;
    const found = page.status === "ok" ? facts.filter((fact, k) => page.quotes[k] && norm(page.quotes[k]).includes(norm(fact))).length : 0;
    row.results.webfetch = { ok: page.status === "ok", found, of: facts.length, chars: null, ms: null, ...(page.error && { error: page.error }) };
  });
}
const toolNames = Object.keys(rows[0].results);
const size = (n) => (n == null ? "—" : n.toLocaleString("en"));
const unreachable = rows.filter((r) => Object.values(r.results).every((x) => x.found === 0));
const scored = rows.filter((r) => !unreachable.includes(r));
// Summary per tool over the scored pages: facts found (a failed page finds none), pages with every fact, size, time.
const median = (xs) => { const s = [...xs].sort((a, b) => a - b); return s.length ? s[Math.floor(s.length / 2)] : 0; };
const total = scored.reduce((a, r) => a + Object.values(r.results)[0].of, 0);
const summary = toolNames.map((name) => {
  const rs = scored.map((r) => r.results[name]);
  const ok = rs.filter((r) => r.ok);
  return {
    name,
    recall: rs.reduce((a, r) => a + r.found, 0) / total,
    complete: rs.filter((r) => r.found === r.of).length,
    failed: rs.length - ok.length,
    medianChars: ok.some((r) => r.chars == null) ? null : median(ok.map((r) => r.chars)),
    totalChars: ok.some((r) => r.chars == null) ? null : ok.reduce((a, r) => a + r.chars, 0),
    medianMs: rs.some((r) => r.ms == null) ? null : median(rs.map((r) => r.ms)),
  };
});
const pct = (x) => `${Math.round(x * 100)}%`;
// The same facts score without the pages linkbrief was fixed for while it was developed (marked "tuned").
const tunedNames = sites.filter((x) => x.tuned).map((x) => x.name);
const untuned = scored.filter((r) => !tunedNames.includes(r.name));
const untunedScore = (name) => untuned.reduce((a, r) => a + r.results[name].found, 0) / untuned.reduce((a, r) => a + r.results[name].of, 0);
const md = [
  `# Benchmark: ${scored.length} Korean web pages`,
  "",
  `Answer facts built ${built} from what Chrome shows on each page (\`bench/build.mjs\`); run ${(saved?.run || new Date().toISOString()).slice(0, 10)} with \`node bench/run.mjs\`.`,
  "Each page has 3 facts: short pieces of its main text, spread over the article (a few were picked by hand where the automatic pick landed in comments or a preview of another article). A tool scores a fact when the piece is in its output, ignoring spaces and Markdown formatting.",
  ...(unreachable.length ? ["", `Not scored (no tool found any fact): ${unreachable.map((r) => `${r.name} (${Object.entries(r.results).map(([k, x]) => `${k} ${x.ok ? `${x.chars} chars` : "failed"}`).join(", ")})`).join("; ")}. Usually the site showed a bot check to every request from the test machine, or all extractors took the same wrong block.`] : []),
  "",
  "| Tool | Facts found | Pages with every fact | Failed pages | Median output (chars) | Total output (chars) | Median time |",
  "|---|---:|---:|---:|---:|---:|---:|",
  ...summary.map((s) => `| ${s.name} | **${pct(s.recall)}** | ${s.complete} / ${scored.length} | ${s.failed} | ${size(s.medianChars)} | ${size(s.totalChars)} | ${s.medianMs == null ? "—" : `${(s.medianMs / 1000).toFixed(1)} s`} |`),
  `| raw HTML | — | — | — | ${median(scored.map((r) => r.rawChars).filter(Boolean)).toLocaleString("en")} | ${scored.reduce((a, r) => a + (r.rawChars || 0), 0).toLocaleString("en")} | — |`,
  "",
  ...(tunedNames.length ? [`Without the ${tunedNames.length} pages linkbrief was fixed for during its development (${tunedNames.join(", ")}), facts found over ${untuned.length} pages: ${toolNames.map((k) => `${k} ${pct(untunedScore(k))}`).join(", ")}.`, ""] : []),
  "Characters, not tokens: Korean text costs roughly one token per 1–2 characters depending on the model's tokenizer.",
  ...(toolNames.includes("webfetch") ? ["", "webfetch is Claude Code's built-in WebFetch, run through Claude Code (it cannot be scripted): one call per page asking whether the page contains each fact and for the sentence that holds it; a fact counts only when that sentence contains it. It returns a model's answer rather than the page, so it has no output size, and on long pages it passes on only the first part word for word and summarizes the rest. Raw answers: `bench/webfetch.json`."] : []),
  "",
  "## Per page",
  "",
  `| Page | Category | ${toolNames.join(" | ")} |`,
  `|---|---|${toolNames.map(() => "---:").join("|")}|`,
  ...rows.map((r) => `| [${r.name}${unreachable.includes(r) ? " (not scored)" : ""}](${r.url}) | ${r.category} | ${toolNames.map((k) => (r.results[k].ok ? `${r.results[k].found}/${r.results[k].of}${r.results[k].chars == null ? "" : ` · ${size(r.results[k].chars)}`}` : "fail")).join(" | ")} |`),
  "",
  "Cells: facts found · output characters.",
  "",
];
fs.writeFileSync(path.join(dir, "RESULTS.md"), md.join("\n"));
fs.writeFileSync(path.join(dir, "results.json"), JSON.stringify({ built, run: saved?.run || new Date().toISOString(), summary, unreachable: unreachable.map((r) => r.name), rows }, null, 2) + "\n");
console.log("\n" + md.slice(5, 7 + summary.length + 1).join("\n"));
process.exit(0);
