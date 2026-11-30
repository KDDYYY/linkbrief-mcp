// robots.txt: always honoured by fetch_site (it crawls); for single links the user asked for, only when
// LINKBRIEF_ROBOTS=always (a person opening a link is not a crawler).
export const AGENT = "linkbrief";

// Rules for an agent (ours by default): the most specific matching "User-agent" group (that agent, else *).
// namedOnly: only a group that names the agent counts (an AI opt-out names the agent; "*" is a crawler rule).
export function parseRobots(text, agent = AGENT, { namedOnly = false } = {}) {
  agent = agent.toLowerCase();
  const groups = [];
  let current = null;
  let lastWasAgent = false;
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, "").trim();
    const m = /^([a-z-]+)\s*:\s*(.*)$/i.exec(line);
    if (!m) continue;
    const key = m[1].toLowerCase();
    const value = m[2].trim();
    if (key === "user-agent") {
      if (!lastWasAgent) groups.push((current = { agents: [], rules: [] }));
      current.agents.push(value.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (current && (key === "allow" || key === "disallow")) current.rules.push({ allow: key === "allow", path: value });
    }
  }
  const mine = groups.filter((g) => g.agents.some((a) => a !== "*" && agent.startsWith(a)));
  if (namedOnly) return mine.flatMap((g) => g.rules);
  return (mine.length ? mine : groups.filter((g) => g.agents.includes("*"))).flatMap((g) => g.rules);
}

const toRegex = (path) => new RegExp(`^${path.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\\\$$/, "$")}`);

// Longest matching rule wins; Allow wins a tie; an empty Disallow allows everything.
export function isAllowed(rules, pathAndQuery) {
  let best = null;
  for (const r of rules) {
    if (!r.path) continue;
    if (!toRegex(r.path).test(pathAndQuery)) continue;
    if (!best || r.path.length > best.path.length || (r.path.length === best.path.length && r.allow)) best = r;
  }
  return !best || best.allow;
}

// Per-origin cache of robots.txt text. A missing or unreadable robots.txt allows everything.
const cache = new Map();
const robotsText = (u, fetchRobots) => {
  if (!cache.has(u.origin)) cache.set(u.origin, fetchRobots(`${u.origin}/robots.txt`).catch(() => ""));
  return cache.get(u.origin);
};
export async function robotsAllows(url, fetchRobots) {
  const u = new URL(url);
  return isAllowed(parseRobots(await robotsText(u, fetchRobots)), u.pathname + u.search);
}

// AI assistants reading a page because a user asked (not crawlers) have their own robots.txt names. Returns the
// first of these agents the site explicitly disallows for this page, or "" if none.
export const AI_USER_AGENTS = ["Claude-User", "ChatGPT-User", "Perplexity-User"];
export async function aiOptOut(url, agents, fetchRobots) {
  const u = new URL(url);
  const text = await robotsText(u, fetchRobots);
  return agents.find((agent) => !isAllowed(parseRobots(text, agent, { namedOnly: true }), u.pathname + u.search)) || "";
}
