// Command line: `npx linkbrief-mcp read <URL> [options]` prints what an agent would get from fetch_page, as
// Markdown on stdout (for a terminal, a script, or another AI tool). It runs the real fetch_page tool in-process,
// so the result is the same: find, outline, section, attachments and related links included.
import { parseArgs } from "node:util";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { closeBrowser } from "./browser.mjs";
import { createServer } from "./tools.mjs";

const HELP = `Read a link as clean Markdown (the same result an AI agent gets through MCP).

Usage: npx linkbrief-mcp read <URL> [options]
       npx linkbrief-mcp setup          Install once and register with Claude Code and Codex

Options:
  --find <words>     Only the passages that mention these words or "quoted phrases"
  --outline          Only the headings, with section sizes
  --section <name>   One section: "#3" or heading text
  --attachments      Also read the documents attached to the page (.hwp, .hwpx, .pdf, ...)
  --changes          Only what changed since the last --changes read (saved on this PC)
  --comments         Also the comments under the post or article
  --links            Keep link URLs in the text
  --render           Open the page in your Chrome/Edge first (normally automatic)
  --max <chars>      Characters to print (default 20000; up to 100000)
  --start <index>    Character offset, to read the next part of a long page
  -h, --help         Show this help

Without a command, linkbrief-mcp runs as an MCP server over stdio (what agents use).`;

export async function cli(argv) {
  let parsed;
  try {
    parsed = parseArgs({
      args: argv[0] === "read" ? argv.slice(1) : argv,
      allowPositionals: true,
      options: {
        find: { type: "string" }, outline: { type: "boolean" }, section: { type: "string" }, attachments: { type: "boolean" }, comments: { type: "boolean" }, changes: { type: "boolean" },
        links: { type: "boolean" }, render: { type: "boolean" }, max: { type: "string" }, start: { type: "string" }, help: { type: "boolean", short: "h" },
      },
    });
  } catch (err) {
    process.stderr.write(`${err.message}\n\n${HELP}\n`);
    return 2;
  }
  const { values: o, positionals } = parsed;
  if (o.help || argv[0] !== "read" || positionals.length !== 1) {
    process.stdout.write(`${HELP}\n`);
    return o.help || argv[0] !== "read" ? 0 : 2;
  }
  const args = {
    url: positionals[0], include_links: !!o.links, render: !!o.render, outline: !!o.outline, attachments: !!o.attachments, comments: !!o.comments, changes: !!o.changes,
    ...(o.find && { find: o.find }), ...(o.section && { section: o.section }),
    ...(o.max && { max_length: Number(o.max) }), ...(o.start && { start_index: Number(o.start) }),
  };
  const [clientSide, serverSide] = InMemoryTransport.createLinkedPair();
  await createServer().connect(serverSide);
  const client = new Client({ name: "linkbrief-cli", version: "1" });
  await client.connect(clientSide);
  try {
    const r = await client.callTool({ name: "fetch_page", arguments: args });
    const text = r.content.filter((c) => c.type === "text").map((c) => c.text).join("\n\n");
    const images = r.content.filter((c) => c.type === "image").length;
    if (r.isError) {
      // Schema errors name tool arguments; say them in the CLI's own terms.
      const invalid = /Input validation error: .*?fetch_page: (.*)$/s.exec(text)?.[1];
      const flags = { max_length: "--max (1000 to 100000)", start_index: "--start (0 or more)", url: "the URL" };
      const message = /Invalid URL/.test(text) ? `Not a valid http(s) URL: ${args.url}`
        : invalid ? `Invalid ${Object.entries(flags).find(([k]) => invalid.includes(k))?.[1] ?? "option"}: ${invalid.replace(/ at \w+$/, "")}` : text;
      process.stderr.write(`${message}\n`);
      return 1;
    }
    process.stdout.write(`${text}${images ? `\n\n[${images} image(s) attached for agents are not shown in a terminal.]` : ""}\n`);
    return 0;
  } finally {
    await client.close();
    await closeBrowser(); // a kept browser would hold the command open for a minute
  }
}
