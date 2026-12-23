// `npx linkbrief-mcp setup`: installs this version once in ~/.linkbrief and registers it with Claude Code and Codex
// to start with plain node. npx checks its install on every start, which can take longer than a client waits.
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

const { version } = JSON.parse(readFileSync(new URL("./package.json", import.meta.url), "utf8"));

// npm, claude and codex are .cmd files on Windows, which only start through a shell.
function run(command, args, options = {}) {
  const windows = process.platform === "win32";
  const r = windows
    ? spawnSync([command, ...args.map((a) => `"${a}"`)].join(" "), { encoding: "utf8", shell: true, ...options })
    : spawnSync(command, args, { encoding: "utf8", ...options });
  return { ok: r.status === 0, output: `${r.stdout || ""}${r.stderr || ""}${r.error?.message || ""}`.trim() };
}

const CLIENTS = [
  { name: "Claude Code", command: "claude", add: ["mcp", "add", "linkbrief", "-s", "user", "--"], remove: "claude mcp remove linkbrief -s user" },
  { name: "Codex", command: "codex", add: ["mcp", "add", "linkbrief", "--"], remove: "codex mcp remove linkbrief" },
];

export function setup({ dir = join(homedir(), ".linkbrief"), spec = `linkbrief-mcp@${version}`, exec = run, print = (s) => process.stdout.write(`${s}\n`) } = {}) {
  print(`Installing ${spec} in ${dir} ...`);
  mkdirSync(dir, { recursive: true });
  // Its own package.json keeps npm from installing into a project further up.
  writeFileSync(join(dir, "package.json"), '{ "private": true }\n');
  const install = exec("npm", ["install", "--save-exact", "--no-audit", "--no-fund", spec], { cwd: dir });
  if (!install.ok) {
    print(`Install failed:\n${install.output}`);
    return 1;
  }
  const server = join(dir, "node_modules", "linkbrief-mcp", "server.mjs");
  let failed = false;
  for (const { name, command, add, remove } of CLIENTS) {
    if (!exec(command, ["--version"]).ok) continue; // not installed
    // An existing entry may hold the user's own settings (API keys, proxy), so it is never replaced here.
    if (exec(command, ["mcp", "get", "linkbrief"]).ok) {
      print(`- ${name}: linkbrief is already registered; left as it is.\n  If it starts with npx, switch to this faster install:  ${remove}  then run setup again.`);
      continue;
    }
    const added = exec(command, [...add, "node", server]);
    failed ||= !added.ok;
    print(added.ok ? `- ${name}: registered. Reopen it to use linkbrief.` : `- ${name}: could not register.\n${added.output}`);
  }
  print(`\nOther apps (Cursor, VS Code, Claude Desktop, ...): add this to their MCP settings.\n${JSON.stringify({ mcpServers: { linkbrief: { command: "node", args: [server] } } }, null, 2)}`);
  print("\nTo update later, run:  npx -y linkbrief-mcp@latest setup");
  return failed ? 1 : 0;
}
