// Builds bench/sites.json: for each source, the page URL and 3 answer facts taken from what a real Chrome
// shows on that page, not from linkbrief, so no tool under test defines its own answers.
// The facts come from the page's largest visible block of paragraphs (skipping menus, sidebars, related-article
// lists, notices and footers), spread over its start, middle and end. A source may also list facts by hand.
// Usage: node bench/build.mjs [--holdout] [--missing | --visible]   (needs Chrome/Edge and puppeteer-core; a few minutes)
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { findBrowser } from "../browser.mjs";

const dir = path.dirname(fileURLToPath(import.meta.url));
// --holdout: the pages chosen after development (sources-holdout.json), never used to change linkbrief.
const set = process.argv.includes("--holdout") ? "-holdout" : process.argv.includes("--english") ? "-en" : "";
// --english: English pages chosen after development (sources-en.json); paragraphs must be English instead of Korean.
const english = set === "-en";
const sources = JSON.parse(fs.readFileSync(path.join(dir, `sources${set}.json`), "utf8"));
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130 Safari/537.36";
const puppeteer = (await import("puppeteer-core")).default;
const browser = await puppeteer.launch({ executablePath: findBrowser(), headless: true, userDataDir: fs.mkdtempSync(path.join(os.tmpdir(), "bench-")) });

async function render(url) {
  const page = await browser.newPage();
  try {
    await page.setUserAgent(UA);
    await page.goto(url, { waitUntil: "networkidle2", timeout: 40000 }).catch(() => {});
    return await page.evaluate((english) => {
      // Page furniture by tag or role, checked below <body> only. Class names are not used: wrappers often carry
      // words like "nav-open"; the largest block of paragraphs beats short sidebar headlines anyway.
      const OUT_TAG = /^(NAV|HEADER|FOOTER|ASIDE)$/;
      const OUT_ROLE = /^(navigation|banner|contentinfo|complementary)$/;
      const isOut = (el) => {
        for (let n = el; n && n !== document.body; n = n.parentElement) {
          if (OUT_TAG.test(n.tagName) || OUT_ROLE.test(n.getAttribute("role") || "")) return true;
        }
        return false;
      };
      const BOILER = english ? /subscribe|sign up|sign in|log in|newsletter|cookie|copyright|all rights reserved|©|advertis|privacy policy|terms of (use|service)|read more|share this|follow us/i : /기자|입력|수정|송고|구독|저작권|무단|전재|재배포|ⓒ|©|copyright|로그인|회원가입|고객센터|사업자|개인정보|이용약관|광고|공유|좋아요|바로가기|더보기|뉴스레터/i;
      const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
      const own = (el) => [...el.childNodes].filter((n) => n.nodeType === 3).map((n) => n.textContent).join(" ").replace(/\s+/g, " ").trim();
      // Visible paragraphs of 60+ characters in reading order: sidebar and "most read" headlines are shorter.
      // A paragraph is an element with real text of its own; its full visible text is used, links included.
      const seen = new Set();
      const lines = [];
      for (const el of document.querySelectorAll("body *")) {
        // Paragraph tags count even when every word sits in a <span> (Namuwiki); other elements need text of their own.
        const paragraph = /^(P|LI|DD|TD|BLOCKQUOTE)$/.test(el.tagName) || own(el).length >= 20;
        if (/^(SCRIPT|STYLE|NOSCRIPT|TEMPLATE)$/.test(el.tagName) || !paragraph || !visible(el) || isOut(el)) continue;
        for (const l of el.innerText.split(/\n+|(?<=[.!?。])\s+/).map((t) => t.replace(/\s+/g, " ").trim())) {
          if (l.length < 60 || !(english ? /[A-Za-z]{4}/ : /[가-힣]{4}/).test(l) || BOILER.test(l) || seen.has(l) || (l.match(/\d/g) || []).length > l.length / 3) continue;
          seen.add(l);
          lines.push(l);
        }
      }
      const links = [...document.querySelectorAll("a[href]")].map((a) => a.href);
      // Everything Chrome shows outside page furniture, for the precision measure in run.mjs.
      for (const el of document.querySelectorAll("nav, header, footer, aside, [role=navigation], [role=banner], [role=contentinfo], [role=complementary]")) el.style.display = "none";
      return {
        url: location.href,
        title: (document.querySelector('meta[property="og:title"]')?.content || document.title || "").trim(),
        lines,
        links,
        main: document.body.innerText,
      };
    }, english);
  } finally {
    await page.close();
  }
}

// 20-character pieces from the front half of the paragraphs, where the article sits before any comments.
const pieces = (lines) => {
  const out = [];
  for (const f of [0.05, 0.25, 0.45]) {
    // The next line whose piece is new (pages repeat paragraphs for desktop and mobile).
    for (let i = Math.min(Math.floor(lines.length * f), lines.length - 1); i < lines.length; i++) {
      const mid = Math.max(0, Math.floor(lines[i].length / 2) - 10);
      const piece = lines[i].slice(mid, mid + 20).trim();
      if (!out.includes(piece)) { out.push(piece); break; }
    }
  }
  return out;
};

// --missing keeps the pages already in sites.json and builds only the others (hand-written facts always apply),
// so adding a page does not hit every site again.
// --visible keeps every page's facts and only records what Chrome shows (for run.mjs's coverage and precision).
const visibleOnly = process.argv.includes("--visible");
const previous = (visibleOnly || process.argv.includes("--missing")) && fs.existsSync(path.join(dir, `sites${set}.json`))
  ? JSON.parse(fs.readFileSync(path.join(dir, `sites${set}.json`), "utf8")).sites : [];
const sites = [];
const visible = {};
for (const s of sources) {
  const kept = previous.find((p) => p.name === s.name);
  if (kept) {
    sites.push(s.facts ? { ...kept, url: s.url || kept.url, facts: s.facts } : kept);
    if (visibleOnly) {
      const page = await render(kept.url).catch(() => null);
      if (page) visible[kept.name] = { lines: page.lines, main: page.main };
      console.log(`${page ? "ok  " : "skip"} ${kept.name} (visible text)`);
    }
    continue;
  }
  try {
    let url = s.url;
    if (!url) {
      const index = await render(s.index);
      const re = new RegExp(`^${s.link}`);
      url = index.links.map((h) => re.exec(h.replace(/#.*$/, ""))?.[0]).find(Boolean);
      if (!url) throw new Error("no article link found on the index page");
    }
    const page = await render(url);
    if (!s.facts && page.lines.length < 3) throw new Error(`not enough visible paragraphs (${page.lines.length})`);
    const facts = s.facts || pieces(page.lines);
    sites.push({ category: s.category, name: s.name, url, title: page.title, facts });
    visible[s.name] = { lines: page.lines, main: page.main };
    console.log(`ok   ${s.name}  ${url}\n     ${facts.join("  |  ")}`);
  } catch (err) {
    console.log(`skip ${s.name}: ${err.message}`);
  }
}
await browser.close();
if (!visibleOnly) fs.writeFileSync(path.join(dir, `sites${set}.json`), JSON.stringify({ built: new Date().toISOString().slice(0, 10), sites }, null, 2) + "\n");
// Large and only a snapshot of the pages on the day: kept out of git (bench/.gitignore), rebuilt with --visible.
const visibleFile = path.join(dir, `visible${set}.json`);
const visibleBefore = fs.existsSync(visibleFile) ? JSON.parse(fs.readFileSync(visibleFile, "utf8")) : {};
if (Object.keys(visible).length) fs.writeFileSync(visibleFile, JSON.stringify({ ...visibleBefore, ...visible }));
console.log(`\n${sites.length} of ${sources.length} sites in bench/sites${set}.json, visible text for ${Object.keys(visible).length}`);
