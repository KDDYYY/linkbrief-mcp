// Reads one downloaded document (PDF, Word, Excel, PowerPoint, Hangul) or web pages in a worker thread, so a file
// built to exhaust memory or loop forever stops this thread, not the server (see ask in page.mjs).
import { parentPort } from "node:worker_threads";

const readers = {
  html: async ({ html, links, url }) => (await import("./page.mjs")).extract(html, { links, url, pick: (await import("./sites.mjs")).pickFor(url) }),
  // Text that is Markdown already (.md files, GitHub), or HTML from a public API.
  text: async ({ markdown, html, links }) => {
    const { tidyMarkdown, toMarkdown } = await import("./page.mjs");
    return markdown != null ? tidyMarkdown(markdown, { links }) : toMarkdown(html, { links });
  },
  pdf: async ({ bytes }) => (await import("./page.mjs")).pdfToMarkdown(bytes),
};
const office = async ({ kind, bytes }) => (await import("./office.mjs")).officeToMarkdown(bytes, kind);

parentPort.on("message", async (message) => {
  try {
    if (message.bytes) message.bytes = Buffer.from(message.bytes.buffer, message.bytes.byteOffset, message.bytes.byteLength);
    parentPort.postMessage({ page: await (readers[message.kind] || office)(message) });
  } catch (err) {
    parentPort.postMessage({ error: err.message });
  }
});
