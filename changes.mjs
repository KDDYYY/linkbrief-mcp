// "What changed since I last read this?" (fetch_page changes=true): the page's text is saved on this PC only when
// asked, and the next such call returns the lines added and removed since then. Nothing is sent anywhere.
// Folder: LINKBRIEF_SNAPSHOT_DIR, or the user's cache folder; LINKBRIEF_SNAPSHOT_DIR=off turns the feature off.
import { createHash } from "node:crypto";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

const MAX_SNAPSHOTS = 200; // oldest deleted beyond this
const MAX_TEXT = 200_000;
const MAX_LINES_SHOWN = 150;

export function snapshotDir() {
  const set = process.env.LINKBRIEF_SNAPSHOT_DIR;
  if (set === "off") return null;
  if (set) return set;
  const base = process.platform === "win32" ? process.env.LOCALAPPDATA || path.join(os.homedir(), "AppData", "Local")
    : process.platform === "darwin" ? path.join(os.homedir(), "Library", "Caches")
    : process.env.XDG_CACHE_HOME || path.join(os.homedir(), ".cache");
  return path.join(base, "linkbrief", "snapshots");
}

const lines = (text) => text.split("\n").map((l) => l.trim()).filter(Boolean);
const when = (ms) => new Date(ms).toISOString().replace("T", " ").slice(0, 16) + " UTC";

// shortcut: a line-set diff (added / removed lines, in page order), not an aligned diff; a moved line is not
// reported. Enough to say what is new on a notice board or article; upgrade to LCS if edits need positions.
// Lines that differ only in their numbers (view counts, times, prices) are "updated", apart from the new ones:
// on a board every row's view count moves between two reads.
const shape = (l) => l.replace(/\d+/g, "#");
export function diffLines(before, after) {
  const old = new Set(lines(before));
  const now = new Set(lines(after));
  const added = [...now].filter((l) => !old.has(l));
  const removed = [...old].filter((l) => !now.has(l));
  // One old line pairs with at most one new line, so a new row that looks like an old one still counts as added.
  const unpaired = new Map();
  for (const l of removed) unpaired.set(shape(l), [...(unpaired.get(shape(l)) || []), l]);
  const updated = [];
  const pairedOld = new Set();
  const newOnly = added.filter((l) => {
    const old = unpaired.get(shape(l))?.shift();
    if (old === undefined) return true;
    pairedOld.add(old);
    updated.push(l);
    return false;
  });
  return { added: newOnly, removed: removed.filter((l) => !pairedOld.has(l)), updated };
}

const list = (sign, items) => [...items.slice(0, MAX_LINES_SHOWN).map((l) => `${sign} ${l}`), ...(items.length > MAX_LINES_SHOWN ? [`(${items.length - MAX_LINES_SHOWN} more)`] : [])].join("\n");

// Returns the reply text and saves `text` as the new snapshot.
export async function compareWithLast(url, text, { now = Date.now() } = {}) {
  const dir = snapshotDir();
  if (!dir) return { text: "[Comparing with an earlier read is turned off on this PC (LINKBRIEF_SNAPSHOT_DIR=off).]", first: true };
  const file = path.join(dir, `${createHash("sha256").update(url).digest("hex").slice(0, 32)}.json`);
  const last = await fs.readFile(file, "utf8").then(JSON.parse).catch(() => null);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(file, JSON.stringify({ url, at: now, text: text.slice(0, MAX_TEXT) }));
  await prune(dir);
  if (!last || last.url !== url) return { text: "[First read of this page with changes=true: this version is saved on this PC, and the next call with changes=true shows what changed since now.]", first: true };
  const { added, removed, updated } = diffLines(last.text, text.slice(0, MAX_TEXT));
  if (!added.length && !removed.length && !updated.length) return { text: `[No change since the last read (${when(last.at)}).]` };
  // Many number-only updates are counters; a few may matter (a price, a date), so those are listed.
  const numbers = updated.length > 10 ? `\n\nNumbers changed in ${updated.length} lines (counters such as views or times).`
    : updated.length ? `\n\nNumbers changed:\n${list("~", updated)}` : "";
  return {
    text: `[Changes since the last read (${when(last.at)}): ${added.length} line(s) added, ${removed.length} removed, ${updated.length} with only numbers changed.]`
      + (added.length ? `\n\nAdded:\n${list("+", added)}` : "") + (removed.length ? `\n\nRemoved:\n${list("-", removed)}` : "") + numbers,
  };
}

async function prune(dir) {
  const names = (await fs.readdir(dir)).filter((n) => n.endsWith(".json"));
  if (names.length <= MAX_SNAPSHOTS) return;
  const stats = await Promise.all(names.map(async (n) => ({ n, t: (await fs.stat(path.join(dir, n))).mtimeMs })));
  stats.sort((a, b) => a.t - b.t);
  await Promise.all(stats.slice(0, names.length - MAX_SNAPSHOTS).map(({ n }) => fs.rm(path.join(dir, n), { force: true })));
}
