// Site adapters: per-site fixes that generic extraction cannot handle.
// To add a site: push { name, match: (URL) => boolean, rewrite?: (URL) => string, refuse?: string }
// and add a test in test.mjs. `refuse` explains why a page cannot be fetched instead of returning a block page.
// A site better read through its public API gives `load(URL, getJson) -> { html | markdown, title, byline,
// siteName, published }` (throw with a reason when unreadable); getJson(url, headers) applies the usual safety checks.
// A site where Readability picks the wrong block can give `pick(document) -> element` holding the article.

export const pickFor = (url) => sites.find((s) => s.pick && s.match(new URL(url)))?.pick;

const decodeHtml = (s) => String(s ?? "")
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
  .replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
const isoDay = (seconds) => new Date(seconds * 1000).toISOString();

// Optional token raises GitHub's limit from 60 to 5,000 requests per hour.
const githubHeaders = () => ({ Accept: "application/vnd.github+json", ...(process.env.GITHUB_TOKEN && { Authorization: `Bearer ${process.env.GITHUB_TOKEN}` }) });
async function githubJson(getJson, url) {
  const json = await getJson(url, githubHeaders());
  if (json && !Array.isArray(json) && json.message) {
    const hint = /rate limit/i.test(json.message) ? " Set GITHUB_TOKEN to raise the limit (60 requests/hour without one)." : "";
    throw new Error(`GitHub API: ${json.message}${hint}`);
  }
  return json;
}

// Stack Exchange API site name from a host: stackoverflow.com -> stackoverflow, math.stackexchange.com -> math.
export function stackExchangeSite(host) {
  host = host.replace(/^www\./, "");
  if (host.endsWith(".stackexchange.com")) return host.slice(0, -".stackexchange.com".length);
  return host === "mathoverflow.net" ? host : host.replace(/\.com$/, "");
}

const GOOGLE_FILE = /^\/(document|spreadsheets|presentation)\/(?:u\/\d+\/)?d\/(?!e\/)([\w-]+)(?:\/|$)/;

export const sites = [
  {
    // Issue and PR pages are heavy apps; the API gives the description, every comment and the changed files.
    name: "github-issue",
    match: (u) => u.hostname === "github.com" && /^\/[^/]+\/[^/]+\/(issues|pull)\/\d+(\/(files|commits|checks))?\/?$/.test(u.pathname),
    async load(u, getJson) {
      const [, owner, repo, , num] = /^\/([^/]+)\/([^/]+)\/(issues|pull)\/(\d+)/.exec(u.pathname);
      const base = `https://api.github.com/repos/${owner}/${repo}`;
      const issue = await githubJson(getJson, `${base}/issues/${num}`);
      const isPr = Boolean(issue.pull_request);
      const [comments, files] = await Promise.all([
        issue.comments ? githubJson(getJson, `${base}/issues/${num}/comments?per_page=100`) : [],
        isPr ? githubJson(getJson, `${base}/pulls/${num}/files?per_page=100`) : [],
      ]);
      const labels = issue.labels?.map((l) => l.name).join(", ");
      const out = [
        `**${isPr ? "Pull request" : "Issue"} · ${issue.state}** · opened by @${issue.user?.login} on ${issue.created_at?.slice(0, 10)}${labels ? ` · labels: ${labels}` : ""}`,
        issue.body?.trim() || "_No description._",
      ];
      if (files.length) {
        out.push(`## Changed files (${files.length}${files.length === 100 ? "+" : ""})`,
          files.map((f) => `- ${f.filename} (${f.status}, +${f.additions} −${f.deletions})`).join("\n"));
      }
      if (comments.length) {
        out.push(`## Comments (${issue.comments}${issue.comments > comments.length ? `, first ${comments.length} shown` : ""})`);
        for (const c of comments) out.push(`### @${c.user?.login} · ${c.created_at?.slice(0, 10)}`, c.body?.trim() || "");
      }
      return { markdown: out.join("\n\n"), title: `${issue.title} (#${num})`, byline: issue.user?.login, siteName: `GitHub · ${owner}/${repo}`, published: issue.created_at };
    },
  },
  {
    // Code file pages -> the raw file (served as text/plain).
    name: "github-blob",
    match: (u) => u.hostname === "github.com" && /^\/[^/]+\/[^/]+\/blob\//.test(u.pathname),
    rewrite: (u) => u.href.replace(/^https:\/\/github\.com\/([^/]+)\/([^/]+)\/blob\//, "https://raw.githubusercontent.com/$1/$2/").replace(/[?#].*$/, ""),
  },
  {
    // The sites answer non-browsers with a bot check; the official API (no key, 300 requests/day) has the content.
    name: "stack-exchange",
    match: (u) => /(^|\.)(stackoverflow|serverfault|superuser|askubuntu|stackexchange)\.com$|^mathoverflow\.net$/.test(u.hostname) && /^\/questions\/\d+/.test(u.pathname),
    async load(u, getJson) {
      const id = /^\/questions\/(\d+)/.exec(u.pathname)[1];
      const site = stackExchangeSite(u.hostname);
      const api = `https://api.stackexchange.com/2.3/questions/${id}`;
      const [q, a] = await Promise.all([
        getJson(`${api}?site=${site}&filter=withbody`),
        getJson(`${api}/answers?site=${site}&filter=withbody&sort=votes&order=desc&pagesize=10`),
      ]);
      if (q.error_message || !q.items?.length) throw new Error(`Stack Exchange API: ${q.error_message || "question not found"}`);
      const question = q.items[0];
      const answers = a.items || [];
      const html = [
        `<p><strong>Question</strong> · score ${question.score} · asked by ${decodeHtml(question.owner?.display_name)} · tags: ${question.tags?.join(", ")}</p>`,
        question.body,
        `<h2>Answers (${question.answer_count}${question.answer_count > answers.length ? `, top ${answers.length} by votes` : ""})</h2>`,
        ...answers.map((x) => `<h3>${x.is_accepted ? "✓ Accepted answer" : "Answer"} · score ${x.score} · ${decodeHtml(x.owner?.display_name)}</h3>${x.body}`),
      ].join("\n");
      return { html, title: decodeHtml(question.title), byline: decodeHtml(question.owner?.display_name), siteName: u.hostname.replace(/^www\./, ""), published: isoDay(question.creation_date) };
    },
  },
  {
    // The item page shows a flat, truncated thread; the official API gives the story and the comment tree.
    name: "hacker-news",
    match: (u) => u.hostname === "news.ycombinator.com" && u.pathname === "/item" && /^\d+$/.test(u.searchParams.get("id") || ""),
    async load(u, getJson) {
      const item = (id) => getJson(`https://hacker-news.firebaseio.com/v0/item/${id}.json`);
      const story = await item(u.searchParams.get("id"));
      if (!story) throw new Error("Hacker News item not found");
      // Breadth-first so the top of every thread comes first; capped to keep the reply and request count small.
      const MAX = 150;
      const byId = new Map();
      let level = story.kids || [];
      while (level.length && byId.size < MAX) {
        const batch = level.slice(0, MAX - byId.size);
        const got = [];
        for (let i = 0; i < batch.length; i += 20) got.push(...(await Promise.all(batch.slice(i, i + 20).map(item)))); // 20 at a time
        got.forEach((c) => c && byId.set(c.id, c));
        level = got.flatMap((c) => (c && !c.deleted && !c.dead ? c.kids || [] : []));
      }
      const render = (ids, depth) => ids.map((id) => byId.get(id)).filter((c) => c && !c.deleted && !c.dead).map((c) =>
        `<blockquote><p><strong>${c.by}</strong> · ${isoDay(c.time).slice(0, 10)}</p>${c.text || ""}${render(c.kids || [], depth + 1)}</blockquote>`).join("");
      const html = [
        story.url ? `<p>Link: <a href="${story.url}">${story.url}</a> (read the article itself with fetch_page)</p>` : "",
        story.text || "",
        `<h2>Comments (${story.descendants ?? 0}${(story.descendants ?? 0) > byId.size ? `, first ${byId.size} shown` : ""})</h2>`,
        render(story.kids || [], 0),
      ].join("\n");
      return { html, title: decodeHtml(story.title || `Comment by ${story.by}`), byline: story.by, siteName: "Hacker News", published: isoDay(story.time) };
    },
  },
  {
    // Abstract pages -> the paper itself.
    name: "arxiv-abs",
    match: (u) => u.hostname === "arxiv.org" && u.pathname.startsWith("/abs/"),
    rewrite: (u) => `https://arxiv.org/pdf/${u.pathname.slice("/abs/".length)}`,
  },
  {
    // The viewer draws the text with JavaScript; "File > Download", open to anyone with a public link, has all of it.
    // Published pages (/d/e/.../pub) are plain web pages and stay as they are.
    name: "google-docs",
    match: (u) => u.hostname === "docs.google.com" && GOOGLE_FILE.test(u.pathname),
    rewrite(u) {
      const [, kind, id] = GOOGLE_FILE.exec(u.pathname);
      const format = { document: "export?format=docx", spreadsheets: "export?format=xlsx", presentation: "export/pptx" }[kind];
      return `https://docs.google.com/${kind}/d/${id}/${format}`;
    },
  },
  {
    // Class names change every build and Readability keeps only one block of the article (3k of 44k chars).
    // Section headings keep stable ids s-1, s-2, ...: the article is the smallest element holding all of them.
    name: "namuwiki",
    match: (u) => u.hostname === "namu.wiki",
    pick(document) {
      const sections = document.querySelectorAll('[id^="s-"]');
      if (!sections.length) return null;
      const last = sections[sections.length - 1];
      let node = sections[0];
      while (node && !node.contains(last)) node = node.parentElement;
      node?.querySelectorAll('a[href^="/edit/"]').forEach((a) => a.remove()); // "[편집]" after every heading
      return node;
    },
  },
  {
    // "Relay" views (lists, home page picks) load the posting by AJAX; the plain view page has it all inline:
    // key facts (career, education, pay, location), the description and the positions table.
    name: "saramin",
    match: (u) => /(^|\.)saramin\.co\.kr$/.test(u.hostname) && /^\/zf_user\/jobs\/relay\/view$/.test(u.pathname) && u.searchParams.get("rec_idx"),
    rewrite: (u) => `https://www.saramin.co.kr/zf_user/jobs/view?rec_idx=${encodeURIComponent(u.searchParams.get("rec_idx"))}`,
  },
  {
    // The job description is an inline frame (iframe srcdoc), often only an image of the posting.
    // The page's meta description carries the summary (career, education, pay, deadline).
    name: "jobkorea",
    match: (u) => /(^|\.)jobkorea\.co\.kr$/.test(u.hostname) && /^\/Recruit\/GI_Read\//i.test(u.pathname),
    pick(document) {
      const frame = document.querySelector("[data-srcdoc]");
      if (!frame) return null;
      frame.querySelectorAll(".mobile").forEach((el) => el.remove()); // the same poster again for phones
      const summary = document.querySelector('meta[name="description"]')?.getAttribute("content");
      if (summary) frame.insertAdjacentHTML("afterbegin", `<p>${summary.replace(/[<&]/g, (c) => (c === "<" ? "&lt;" : "&amp;"))}</p>`);
      return frame;
    },
  },
  {
    // The video page's own text is only the site's legal footer; its title, channel and description are in the page data.
    name: "youtube",
    match: (u) => /^(www\.|m\.)?youtube\.com$/.test(u.hostname) && /^\/(watch|shorts\/|live\/)/.test(u.pathname),
    pick(document) {
      const script = [...document.querySelectorAll("script")].map((s) => /"shortDescription":("(?:[^"\\]|\\.)*")/.exec(s.textContent)?.[1]).find(Boolean);
      if (!script) return null;
      const box = document.createElement("div");
      const add = (text) => { const p = document.createElement("p"); p.textContent = text; box.append(p); };
      const channel = document.querySelector('[itemprop="author"] [itemprop="name"]')?.getAttribute("content");
      const date = document.querySelector('meta[itemprop="datePublished"]')?.getAttribute("content")?.slice(0, 10);
      add([channel && `Channel: ${channel}`, date && `Published: ${date}`].filter(Boolean).join(" · "));
      add("Only the uploader's description is below. What is said or shown in the video (captions, transcript) was not read.");
      for (const line of JSON.parse(script).split("\n")) if (line.trim()) add(line);
      return box;
    },
  },
  {
    // Returns a short "trouble accessing Google Search" page to non-browser clients.
    name: "google-search",
    match: (u) => /(^|\.)google\.[a-z.]+$/.test(u.hostname) && u.pathname === "/search",
    refuse: "Google search result pages block automated access. Use Claude's own web search, or pass the URL of a result page instead.",
  },
  {
    // Desktop pages wrap the post in an iframe; the mobile PostView page has the body inline.
    name: "naver-blog",
    match: (u) => /^(m\.)?blog\.naver\.com$/.test(u.hostname),
    rewrite(u) {
      let blogId = u.searchParams.get("blogId");
      let logNo = u.searchParams.get("logNo");
      const parts = u.pathname.split("/").filter(Boolean); // blog.naver.com/{blogId}/{logNo}
      if (!blogId && parts.length >= 2 && /^\d+$/.test(parts[1])) [blogId, logNo] = parts;
      if (!blogId || !logNo) return u.href;
      return `https://m.blog.naver.com/PostView.naver?blogId=${encodeURIComponent(blogId)}&logNo=${encodeURIComponent(logNo)}`;
    },
  },
];

// The normalized address of a Google Docs, Sheets or Slides link (see "google-docs" above).
export const isGoogleExport = (url) => /^https:\/\/docs\.google\.com\/[a-z]+\/d\/[^/]+\/export\b/.test(url);

export function normalizeUrl(raw) {
  const u = new URL(raw);
  const refused = sites.find((s) => s.refuse && s.match(u));
  if (refused) throw new Error(refused.refuse);
  const site = sites.find((s) => s.rewrite && s.match(u));
  return site ? site.rewrite(u) : u.href;
}
