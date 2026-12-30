// Optional headless rendering with the Chrome or Edge already installed on this PC (via puppeteer-core,
// which downloads no browser). Used for pages that build their content with JavaScript or block plain requests.
// Off with LINKBRIEF_BROWSER=off; point at a specific browser with LINKBRIEF_BROWSER=<path to executable>.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { startGuardProxy } from "./guard-proxy.mjs";

const CANDIDATES = {
  win32: [
    path.join(process.env.PROGRAMFILES || "C:\\Program Files", "Google\\Chrome\\Application\\chrome.exe"),
    path.join(process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)", "Google\\Chrome\\Application\\chrome.exe"),
    path.join(process.env.LOCALAPPDATA || "", "Google\\Chrome\\Application\\chrome.exe"),
    path.join(process.env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)", "Microsoft\\Edge\\Application\\msedge.exe"),
    path.join(process.env.PROGRAMFILES || "C:\\Program Files", "Microsoft\\Edge\\Application\\msedge.exe"),
  ],
  darwin: [
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
    "/Applications/Chromium.app/Contents/MacOS/Chromium",
  ],
  linux: ["/usr/bin/google-chrome", "/usr/bin/google-chrome-stable", "/usr/bin/chromium", "/usr/bin/chromium-browser", "/usr/bin/microsoft-edge"],
};

export function findBrowser() {
  const setting = process.env.LINKBRIEF_BROWSER;
  if (setting === "off") return null;
  if (setting) return fs.existsSync(setting) ? setting : null;
  return (CANDIDATES[process.platform] || CANDIDATES.linux).find((p) => p && fs.existsSync(p)) || null;
}

// Renders url and returns the final HTML. Every request the page makes goes through checkUrl
// (the same private-address guard as plain fetches); images, media and fonts are skipped.
// Renders run one at a time, so fetch_pages with many JS pages never opens ten browsers at once.
// The browser is kept for a minute between pages (see withBrowser); each page gets a new, empty browser context.
let queue = Promise.resolve();
export function renderPage(url, checkUrl) {
  const run = queue.then(() => renderNow(url, checkUrl));
  queue = run.catch(() => {});
  return run;
}

// Cuts a tall image into JPEG tiles (each at most 1,500 px high, overlapping so no line of text is lost),
// scaled to at most 1,568 px wide. The page loads nothing from the network.
export function sliceImage(bytes, mimeType, { tileHeight = 1500, overlap = 60, maxTiles = 8 } = {}) {
  const slice = async (page) => {
    await page.setRequestInterception(true);
    page.on("request", (req) => (req.url().startsWith("data:") ? req.continue() : req.abort()).catch(() => {}));
    await page.setContent(`<style>*{margin:0}img{display:block;max-width:1568px}</style><img src="data:${mimeType};base64,${Buffer.from(bytes).toString("base64")}">`);
    const { width, height } = await page.$eval("img", (img) => img.decode().then(() => img.getBoundingClientRect().toJSON()));
    const tiles = [];
    for (let y = 0; y < height && tiles.length < maxTiles; y += tileHeight - overlap) {
      tiles.push(await page.screenshot({ type: "jpeg", quality: 85, clip: { x: 0, y, width, height: Math.min(tileHeight, height - y) }, captureBeyondViewport: true }));
      if (y + tileHeight >= height) break;
    }
    return tiles;
  };
  const run = queue.then(() => withBrowser((page) => within(limits.renderMs, slice(page), "The browser did not finish cutting the image"), { width: 1568, height: tileHeight }));
  queue = run.catch(() => {});
  return run;
}

// A page can stall the browser after loading (an alert() waiting for a click, a script that never yields), and
// page.content() then waits forever: dialogs are dismissed, and each step and the whole render have deadlines.
// Opening a tab takes well under a second; a browser that does not manage it in openMs has hung.
export const limits = { renderMs: 45_000, openMs: 15_000, closeMs: 5000 }; // changed only by tests
const within = (ms, promise, what) => Promise.race([promise, new Promise((_, fail) => setTimeout(() => fail(new Error(what)), ms).unref())]);

async function renderNow(url, checkUrl) {
  return withBrowser((page) => within(limits.renderMs, renderIn(page, url, checkUrl), `The page did not finish rendering within ${limits.renderMs / 1000} seconds in the browser: ${url}`));
}

async function renderIn(page, url, checkUrl) {
  {
    page.on("dialog", (d) => d.dismiss().catch(() => {}));
    await page.setRequestInterception(true);
    const allowed = new Map(); // host -> Promise<boolean>
    page.on("request", async (req) => {
      try {
        if (["image", "media", "font"].includes(req.resourceType())) return await req.abort();
        const u = new URL(req.url());
        if (u.protocol === "data:" || u.protocol === "blob:") return await req.continue();
        if (!allowed.has(u.host)) allowed.set(u.host, checkUrl(u.href).then(() => true, () => false));
        if (!(await allowed.get(u.host))) return await req.abort("blockedbyclient");
        approvedHosts.add(u.hostname.replace(/^\[|\]$/g, ""));
        return await req.continue();
      } catch { /* request already handled or page closed */ }
    });
    const response = await page.goto(url, { waitUntil: "networkidle2", timeout: 30000 }).catch((err) => {
      if (!/timeout/i.test(err.message)) throw err; // slow pages: use what has rendered so far
      return null;
    });
    await within(5000, page.evaluate(markConcealed), "hidden-text check timed out").catch(() => {});
    return { url: page.url(), status: response?.status() ?? 200, html: await within(10_000, page.content(), `The page stopped responding after loading: ${url}`) };
  }
}

// Text a person cannot see but an extractor would read, a known way to slip instructions to AI agents: moved far
// off-screen, near-zero font size or transparent, or the same colour as its background. Marked here, where the real styles
// are known, and removed by page.mjs. display:none is left alone (closed tabs and menus hold real content).
// Runs in the page.
function markConcealed() {
  const rgba = (c) => { const m = /rgba?\(([\d.]+), ([\d.]+), ([\d.]+)(?:, ([\d.]+))?\)/.exec(c); return m ? m.slice(1, 5).map((x, i) => (x === undefined && i === 3 ? 1 : Number(x))) : null; };
  const background = (el) => {
    for (let n = el; n; n = n.parentElement) {
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c && c[3] > 0.9) return c;
      if (getComputedStyle(n).backgroundImage !== "none") return null; // text over an image: colour says nothing
    }
    return [255, 255, 255, 1];
  };
  for (const el of document.body.querySelectorAll("*")) {
    const own = [...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 0);
    if (!own) continue;
    const s = getComputedStyle(el);
    if (s.display === "none") continue;
    const r = el.getBoundingClientRect();
    const color = rgba(s.color);
    const bg = color && background(el);
    // Long text only: a short white-on-white line is more likely a heading over a background drawn another way.
    const sameColour = bg && color[3] > 0.9 && el.textContent.trim().length >= 40 && Math.abs(color[0] - bg[0]) + Math.abs(color[1] - bg[1]) + Math.abs(color[2] - bg[2]) < 12;
    // Transparent text is a gradient heading when the background is clipped to it.
    const transparent = color && color[3] === 0 && s.backgroundClip !== "text" && s.webkitBackgroundClip !== "text";
    // Not opacity: fade-in animations start every block at 0 until it scrolls into view.
    if (r.right < -1000 || r.bottom < -1000 || parseFloat(s.fontSize) <= 1 || transparent || sameColour) {
      el.setAttribute("data-linkbrief-concealed", "");
    }
  }
}

// One browser is kept for IDLE_MS after its last use, so pages read one after another skip Chrome's start-up
// (about 2-3 s each). Every use gets its own new browser context (like an incognito window): no cookies,
// storage or logins carry over from one page to the next, and the profile is a new empty folder per browser.
const IDLE_MS = 60_000;
let shared = null; // { browser: Promise<Browser>, dir, timer }

async function launch() {
  const executablePath = findBrowser();
  if (!executablePath) throw new Error("No Chrome or Edge found for JavaScript rendering (set LINKBRIEF_BROWSER to its path).");
  let puppeteer;
  try { puppeteer = (await import("puppeteer-core")).default; } catch {
    throw new Error("JavaScript rendering needs the optional puppeteer-core package (npm install puppeteer-core).");
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "linkbrief-")); // fresh profile: no cookies or logins
  // Chrome's own background traffic (component and safe-browsing updates, Google account checks) is turned off:
  // linkbrief contacts only the pages it is asked to read.
  const args = ["--no-first-run", "--no-default-browser-check", "--lang=ko-KR", "--disable-background-networking", "--disable-component-update",
    "--disable-sync", "--disable-domain-reliability", "--disable-client-side-phishing-detection", "--no-pings", "--disable-features=OptimizationHints,MediaRouter,AutofillServerCommunication"];
  // Same proxy as plain requests (see page.mjs); Chrome takes NO_PROXY as a semicolon list.
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy || process.env.HTTP_PROXY || process.env.http_proxy;
  const noProxy = process.env.NO_PROXY || process.env.no_proxy;
  if (proxy) args.push(`--proxy-server=${proxy}`);
  if (proxy && noProxy) args.push(`--proxy-bypass-list=${noProxy.split(",").map((s) => s.trim()).filter(Boolean).join(";")}`);
  // Without a corporate proxy, Chrome connects through linkbrief's own guard proxy (guard-proxy.mjs), so its
  // connections are checked like linkbrief's (DNS rebinding included). Behind a corporate proxy, that proxy
  // resolves names and its rules apply, as for plain requests.
  // Only hosts a page request was just approved for: Chrome's own background traffic never passes that check.
  const guard = !proxy && browserLookup ? await startGuardProxy(browserLookup, (host) => approvedHosts.has(host)) : null;
  if (guard) args.push(`--proxy-server=http://127.0.0.1:${guard.port}`);
  const browser = puppeteer.launch({ executablePath, headless: true, userDataDir: dir, args });
  browser.catch(() => { removeDir(dir); guard?.close(); });
  return { browser, dir, timer: null, guard };
}

// The DNS lookup that refuses private addresses (page.mjs's guardedLookup), set by page.mjs.
let browserLookup = null;
const approvedHosts = new Set();
export const setBrowserLookup = (lookup) => { browserLookup = lookup; };

// Windows can keep profile files locked for a moment after close; leftovers in tmp are harmless.
function removeDir(dir) {
  try { fs.rmSync(dir, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* ignore */ }
}

async function closeShared(s, { hung } = {}) {
  if (shared === s) shared = null;
  clearTimeout(s.timer);
  const browser = await s.browser.catch(() => null);
  if (hung) browser?.process()?.kill("SIGKILL"); // it would not answer close() either
  await browser?.close().catch(() => {});
  s.guard?.close();
  removeDir(s.dir);
}

async function openPage(viewport, retry = true) {
  if (shared && !(await shared.browser.catch(() => null))?.connected) await closeShared(shared);
  shared ??= await launch();
  const s = shared;
  clearTimeout(s.timer);
  const browser = await s.browser.catch((err) => { closeShared(s); throw err; });
  const open = async () => {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    if (viewport) await page.setViewport(viewport);
    return { s, context, page };
  };
  return within(limits.openMs, open(), "The browser stopped responding").catch(async (err) => {
    await closeShared(s, { hung: true });
    if (!retry) throw err;
    return openPage(viewport, false); // a browser can hang or die between pages: once more, with a new one
  });
}

async function withBrowser(fn, viewport) {
  const { s, context, page } = await openPage(viewport);
  try {
    return await fn(page);
  } finally {
    if (await within(limits.closeMs, context.close(), "close").then(() => false, () => true)) await closeShared(s, { hung: true });
    else (s.timer = setTimeout(() => closeShared(s), IDLE_MS)).unref(); // an idle browser never keeps the process alive; puppeteer closes it when the process exits
  }
}

// For tests and shutdown: close the kept browser now.
export const closeBrowser = () => (shared ? closeShared(shared) : Promise.resolve());
