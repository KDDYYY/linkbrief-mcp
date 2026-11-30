// Reads one downloaded document (PDF, Word, Excel, PowerPoint, Hangul) in a worker thread, so a file built to
// exhaust memory or loop forever stops this thread, not the server (see parseDocument in page.mjs).
import { parentPort } from "node:worker_threads";

parentPort.once("message", async ({ kind, bytes }) => {
  try {
    const data = Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    const page = kind === "pdf"
      ? await (await import("./page.mjs")).pdfToMarkdown(data)
      : (await import("./office.mjs")).officeToMarkdown(data, kind);
    parentPort.postMessage({ page });
  } catch (err) {
    parentPort.postMessage({ error: err.message });
  }
});
