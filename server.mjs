#!/usr/bin/env node
// MCP server over stdio: gives the agent fetch_page, fetch_pages and fetch_site (defined in tools.mjs).
// `linkbrief-mcp read <URL>` prints the same result in a terminal instead (see cli.mjs); `setup` installs it (setup.mjs).
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";

// stdout carries the MCP protocol (or the CLI's Markdown); a library warning printed there (pdf.js does) would
// corrupt it, so console output goes to stderr. The CLI writes its result with process.stdout directly.
console.log = console.info = console.debug = console.error;

if (["read", "--help", "-h"].includes(process.argv[2])) {
  const { cli } = await import("./cli.mjs");
  process.exitCode = await cli(process.argv.slice(2));
} else if (process.argv[2] === "setup") {
  const { setup } = await import("./setup.mjs");
  process.exitCode = setup();
} else {
  // Imported after the override so warnings printed while modules load also go to stderr.
  const { createServer } = await import("./tools.mjs");
  await createServer().connect(new StdioServerTransport());
}
