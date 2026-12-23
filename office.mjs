// Office documents from links: .docx, .pptx, .xlsx and .hwpx (Hangul). All are ZIP files of XML;
// only the XML parts that hold text are unpacked. Binary .hwp (HWP 5.0) is read from its OLE container.
import CFB from "cfb";
import { Inflate, strFromU8, Unzip, UnzipInflate, unzipSync } from "fflate";
import { DOMParser } from "linkedom";

const TYPES = {
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "application/vnd.openxmlformats-officedocument.presentationml.presentation": "pptx",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet": "xlsx",
  "application/hwp+zip": "hwpx",
  "application/vnd.hancom.hwpx": "hwpx",
  "application/x-hwp": "hwp",
  "application/haansofthwp": "hwp",
  "application/vnd.hancom.hwp": "hwp",
};

// Content-Types servers use for "just download this" (government sites: application/x-download).
const GENERIC = /^(application\/(octet-stream|zip|x-zip-compressed|download|x-download|force-download|unknown|binary)|binary\/octet-stream)$/;
export const isGenericType = (type) => { const t = (type || "").split(";")[0].trim().toLowerCase(); return !t || GENERIC.test(t); };

// Document kind (pdf, docx, pptx, xlsx, hwpx, hwp) from the Content-Type, or from the file name when the type is
// generic. name is a URL or a file name from Content-Disposition (download.do?fileId=… links carry it only there).
export function documentKind(type, name) {
  const t = (type || "").split(";")[0].trim().toLowerCase();
  if (/^application\/(x-)?pdf$/.test(t)) return "pdf";
  if (TYPES[t]) return TYPES[t];
  if (!isGenericType(t)) return null;
  const path = /^https?:\/\//i.test(name || "") ? new URL(name).pathname : name || "";
  return /\.(pdf|docx|pptx|xlsx|hwpx|hwp)$/i.exec(path)?.[1].toLowerCase() ?? null;
}
export const officeKind = (type, name) => { const kind = documentKind(type, name); return kind === "pdf" ? null : kind; };

// Document kind from the first bytes, for downloads that give neither a useful type nor a name.
export function sniffKind(bytes) {
  const b = Buffer.from(bytes.subarray(0, 8));
  if (b.length < 8) return null;
  if (b.toString("latin1", 0, 5) === "%PDF-") return "pdf";
  if (b.readUInt32BE(0) === 0xd0cf11e0) return "hwp"; // OLE container; hwp() says so if it is an old Word or Excel file instead
  if (b.toString("latin1", 0, 2) !== "PK") return null;
  const names = [];
  try { unzipSync(new Uint8Array(bytes), { filter: (f) => { names.push(f.name); return false; } }); } catch { return null; }
  const has = (prefix) => names.some((n) => n.startsWith(prefix));
  return has("word/") ? "docx" : has("ppt/") ? "pptx" : has("xl/") ? "xlsx" : has("Contents/") ? "hwpx" : null;
}

const MAX_UNPACKED = 60 * 1024 * 1024;
const WANTED = /^(word\/document\.xml|ppt\/slides\/slide\d+\.xml|xl\/(workbook\.xml|sharedStrings\.xml|styles\.xml|worksheets\/sheet\d+\.xml|_rels\/workbook\.xml\.rels)|docProps\/core\.xml|Contents\/section\d+\.xml)$/;

// Unpacks only the XML parts we read, refusing archives that declare more than MAX_UNPACKED.
function unpack(bytes) {
  // Counts what is actually inflated, not the sizes the archive declares (a hostile file can understate them).
  let total = 0;
  const files = {};
  const unzip = new Unzip((file) => {
    if (!WANTED.test(file.name)) return;
    const parts = [];
    file.ondata = (err, chunk, final) => {
      if (err) throw err;
      total += chunk.length;
      if (total > MAX_UNPACKED) throw new Error("Document unpacks to more than 60 MB; not read");
      parts.push(chunk);
      if (final) files[file.name] = strFromU8(Buffer.concat(parts));
    };
    file.start();
  });
  unzip.register(UnzipInflate);
  unzip.push(new Uint8Array(bytes), true);
  return files;
}

const unxml = (s) => s
  .replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'")
  .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
  .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
  .replace(/&amp;/g, "&");
const texts = (xml, tag) => [...xml.matchAll(new RegExp(`<${tag}(?:\\s[^>]*)?>([^<]*)</${tag}>`, "g"))].map((m) => unxml(m[1])).join("");
const byNumber = (prefix, files) => Object.keys(files).filter((k) => k.startsWith(prefix)).sort((a, b) => Number(/(\d+)\.xml$/.exec(a)[1]) - Number(/(\d+)\.xml$/.exec(b)[1]));
const cell = (s) => s.replace(/\s+/g, " ").replace(/\|/g, "\\|").trim();
const table = (rows) => {
  const width = Math.max(...rows.map((r) => r.length));
  const line = (r) => `| ${Array.from({ length: width }, (_, i) => cell(r[i] ?? "")).join(" | ")} |`;
  return [line(rows[0]), line(Array(width).fill("---")), ...rows.slice(1).map(line)].join("\n");
};

function docx(files) {
  const body = files["word/document.xml"] || "";
  const out = [];
  // Top-level paragraphs and tables in document order.
  for (const [block] of body.matchAll(/<w:tbl>[\s\S]*?<\/w:tbl>|<w:p[ >][\s\S]*?<\/w:p>|<w:p\/>/g)) {
    if (block.startsWith("<w:tbl>")) {
      const rows = [...block.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)].map(([tr]) => [...tr.matchAll(/<w:tc[ >][\s\S]*?<\/w:tc>/g)].map(([tc]) => texts(tc, "w:t")));
      if (rows.length) out.push(table(rows));
      continue;
    }
    const text = texts(block.replace(/<w:tab\/>/g, "<w:t>\t</w:t>").replace(/<w:br\/>/g, "<w:t>\n</w:t>"), "w:t").trim();
    if (!text) continue;
    const style = /<w:pStyle w:val="([^"]+)"/.exec(block)?.[1] || "";
    const level = /^title$/i.test(style) ? 1 : Number(/^heading\s?(\d)$/i.exec(style)?.[1] || 0);
    out.push(level ? `${"#".repeat(Math.min(level + 1, 6))} ${text}` : text);
  }
  return out.join("\n\n");
}

function pptx(files) {
  return byNumber("ppt/slides/slide", files).map((name, i) => {
    const paras = [...files[name].matchAll(/<a:p>[\s\S]*?<\/a:p>/g)].map(([p]) => texts(p, "a:t").trim()).filter(Boolean);
    return `## Slide ${i + 1}\n\n${paras.join("\n\n")}`;
  }).join("\n\n");
}

const MAX_ROWS = 200;
const MAX_COLS = 50;

// Excel stores dates as day counts; a cell whose number format is a date or time is shown as ISO text.
// Built-in format ids for dates/times (including the CJK locale ones 27-36 and 50-58).
const BUILTIN_DATE = new Set([14, 15, 16, 17, 22, 27, 28, 29, 30, 31, 34, 35, 36, 50, 51, 52, 53, 54, 57, 58]);
const BUILTIN_TIME = new Set([18, 19, 20, 21, 32, 33, 45, 46, 47, 55, 56]);
// Per cell style index (the "s" attribute): "date", "datetime", "time" or undefined.
function dateStyles(stylesXml) {
  const custom = Object.fromEntries([...stylesXml.matchAll(/<numFmt [^>]*numFmtId="(\d+)"[^>]*formatCode="([^"]*)"/g)].map(([, id, code]) => [id, unxml(code)]));
  const xfs = /<cellXfs[^>]*>([\s\S]*?)<\/cellXfs>/.exec(stylesXml)?.[1] || "";
  return [...xfs.matchAll(/<xf [^>]*?numFmtId="(\d+)"/g)].map(([, id]) => {
    if (BUILTIN_DATE.has(Number(id))) return Number(id) === 22 ? "datetime" : "date";
    if (BUILTIN_TIME.has(Number(id))) return "time";
    const code = (custom[id] || "").replace(/"[^"]*"|\[[^\]]*\]|\\./g, ""); // drop literals, colours, locales
    if (/[dy]/i.test(code)) return /h/i.test(code) ? "datetime" : "date";
    if (/h/i.test(code)) return "time";
    return undefined;
  });
}
// shortcut: ignores Excel's 1900 leap-year bug, so serials before 1900-03-01 are one day off; such dates are rare in practice.
function excelDate(value, kind, date1904) {
  const n = Number(value);
  if (!Number.isFinite(n)) return value;
  const iso = new Date(Date.UTC(1899, 11, 30) + Math.round((n + (date1904 ? 1462 : 0)) * 86400000)).toISOString();
  return kind === "time" ? iso.slice(11, 16) : kind === "datetime" ? `${iso.slice(0, 10)} ${iso.slice(11, 16)}` : iso.slice(0, 10);
}

function xlsx(files) {
  const styles = dateStyles(files["xl/styles.xml"] || "");
  const date1904 = /date1904="(1|true)"/.test(files["xl/workbook.xml"] || "");
  const shared = [...(files["xl/sharedStrings.xml"] || "").matchAll(/<si>([\s\S]*?)<\/si>/g)].map(([, si]) => texts(si, "t"));
  const rels = Object.fromEntries([...(files["xl/_rels/workbook.xml.rels"] || "").matchAll(/<Relationship [^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g)].map(([, id, t]) => [id, `xl/${t.replace(/^\/?xl\//, "")}`]));
  const sheets = [...(files["xl/workbook.xml"] || "").matchAll(/<sheet [^>]*name="([^"]+)"[^>]*r:id="([^"]+)"/g)].map(([, name, id]) => ({ name: unxml(name), file: rels[id] }));
  const col = (ref) => [...ref.replace(/\d+/g, "")].reduce((n, ch) => n * 26 + ch.charCodeAt(0) - 64, 0) - 1;
  return sheets.filter((s) => files[s.file]).map((s) => {
    const rows = [...files[s.file].matchAll(/<row [^>]*>([\s\S]*?)<\/row>/g)].map(([, row]) => {
      const values = [];
      for (const [, attrs, inner] of row.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const ref = /r="([A-Z]+)\d+"/.exec(attrs)?.[1];
        const kind = /t="(\w+)"/.exec(attrs)?.[1];
        const v = /<v>([^<]*)<\/v>/.exec(inner || "")?.[1];
        const dateKind = !kind || kind === "n" ? styles[Number(/\bs="(\d+)"/.exec(attrs)?.[1])] : undefined;
        values[ref ? col(ref) : values.length] = kind === "s" ? shared[Number(v)] ?? ""
          : kind === "inlineStr" ? texts(inner || "", "t")
            : dateKind && v != null ? excelDate(v, dateKind, date1904) : unxml(v ?? "");
      }
      return Array.from(values.slice(0, MAX_COLS), (x) => x ?? "");
    }).filter((r) => r.some(Boolean));
    if (!rows.length) return `## Sheet: ${s.name}\n\n(empty)`;
    const note = rows.length > MAX_ROWS ? `\n\n(First ${MAX_ROWS} of ${rows.length} rows.)` : "";
    // Google Sheets writes every row out to column Z: columns with nothing in any row go from the right end.
    const width = Math.max(...rows.map((r) => r.findLastIndex(Boolean))) + 1;
    return `## Sheet: ${s.name}\n\n${table(rows.slice(0, MAX_ROWS).map((r) => r.slice(0, width)))}${note}`;
  }).join("\n\n");
}

// HWPX: section XML with paragraphs (hp:p > hp:run > hp:t). A table (hp:tbl) sits inside a paragraph's run;
// each cell (hp:tc) has its address (hp:cellAddr) and span (hp:cellSpan) and holds paragraphs of its own.
// Tables are rendered like .hwp tables (renderHwpTable).
const children = (el, tag) => [...el.childNodes].filter((n) => n.nodeType === 1 && n.tagName === tag);
function hwpxParagraph(p) {
  const out = [];
  let text = "";
  const flush = () => { if (text.replace(/\s+/g, " ").trim()) out.push(text.replace(/[ \t]+/g, " ").trim()); text = ""; };
  const walk = (el) => {
    for (const node of el.childNodes) {
      if (node.nodeType !== 1) continue;
      if (node.tagName === "hp:t") text += node.textContent;
      else if (node.tagName === "hp:tbl") { flush(); out.push(hwpxTable(node)); }
      else walk(node);
    }
  };
  walk(p);
  flush();
  return out;
}
function hwpxTable(tbl) {
  const cells = new Map();
  for (const tr of children(tbl, "hp:tr")) {
    for (const tc of children(tr, "hp:tc")) {
      const addr = children(tc, "hp:cellAddr")[0], span = children(tc, "hp:cellSpan")[0];
      const cell = { c: Number(addr?.getAttribute("colAddr") || 0), r: Number(addr?.getAttribute("rowAddr") || 0), text: [] };
      for (const list of children(tc, "hp:subList")) for (const p of children(list, "hp:p")) cell.text.push(...hwpxParagraph(p).map((b) => b.replace(/\n+/g, " / ")));
      cells.set(`${cell.r},${cell.c}`, cell);
    }
  }
  return renderHwpTable({ rows: Number(tbl.getAttribute("rowCnt") || 0), cols: Number(tbl.getAttribute("colCnt") || 0), cells });
}
function hwpx(files) {
  const blocks = [];
  for (const name of byNumber("Contents/section", files)) {
    const sec = new DOMParser().parseFromString(files[name], "text/xml").documentElement;
    if (!sec) continue; // not well-formed XML: nothing readable in this section
    for (const p of children(sec, "hp:p")) blocks.push(...hwpxParagraph(p));
  }
  return blocks.filter(Boolean).join("\n\n");
}

// Binary Hangul (.hwp, HWP 5.0): an OLE compound file whose BodyText/SectionN streams hold records; paragraph text
// is in PARA_TEXT records as UTF-16LE, with control characters for tables, fields and objects in between.
// Distribution-protected (배포용) and password-protected documents are encrypted and refused with a reason.
// Tables (schedules, budgets, quotas: the heart of many public documents) become Markdown tables.
const HWPTAG_PARA_TEXT = 67;
const HWPTAG_CTRL_HEADER = 71;
const HWPTAG_LIST_HEADER = 72;
const HWPTAG_TABLE = 77;

// Raw deflate with a running cap: stops as soon as the output passes `cap`, before a hostile file fills memory.
function inflateCapped(data, cap) {
  const parts = [];
  let total = 0;
  const inflater = new Inflate((chunk) => {
    total += chunk.length;
    if (total > cap) throw new Error("Document unpacks to more than 60 MB; not read");
    parts.push(chunk);
  });
  inflater.push(new Uint8Array(data), true);
  return Buffer.concat(parts);
}

// Records of one section -> Markdown blocks. A table is a "tbl " control at level L, its TABLE record (rows, columns)
// and one LIST_HEADER per cell at L+1 (column, row, spans at bytes 8-15), and the cell's paragraphs at L+2.
// Any record back at level L or above ends the table. A table inside a cell is folded into that cell's text.
function hwpBlocks(data) {
  const blocks = [];
  const stack = []; // open tables: { level, rows, cols, cells: Map("r,c" -> { r, c, cs, rs, text[] }), cell }
  const closeTable = () => {
    const t = stack.pop();
    const rendered = renderHwpTable(t);
    if (stack.length) stack[stack.length - 1].cell?.text.push(rendered.replace(/\n+/g, " / "));
    else blocks.push(rendered);
  };
  for (let at = 0; at + 4 <= data.length; ) {
    const head = data.readUInt32LE(at);
    let size = head >>> 20;
    at += 4;
    if (size === 0xfff) { size = data.readUInt32LE(at); at += 4; }
    const tag = head & 0x3ff, level = (head >>> 10) & 0x3ff, body = data.subarray(at, at + size);
    at += size;
    while (stack.length && level <= stack[stack.length - 1].level) closeTable();
    const table = stack[stack.length - 1];
    if (tag === HWPTAG_CTRL_HEADER && body.length >= 4 && Buffer.from(body.subarray(0, 4)).reverse().toString("latin1") === "tbl ") {
      stack.push({ level, rows: 0, cols: 0, cells: new Map(), cell: null });
    } else if (tag === HWPTAG_TABLE && table && level === table.level + 1 && body.length >= 8) {
      table.rows = body.readUInt16LE(4);
      table.cols = body.readUInt16LE(6);
    } else if (tag === HWPTAG_LIST_HEADER && table && level === table.level + 1 && body.length >= 16) {
      const cell = { c: body.readUInt16LE(8), r: body.readUInt16LE(10), cs: body.readUInt16LE(12) || 1, rs: body.readUInt16LE(14) || 1, text: [] };
      table.cells.set(`${cell.r},${cell.c}`, cell);
      table.cell = cell;
    } else if (tag === HWPTAG_PARA_TEXT) {
      const text = paraText(body).replace(/[ \t]+/g, " ").trim();
      if (!text) continue;
      if (table?.cell) table.cell.text.push(text);
      else if (!table) blocks.push(text);
    }
  }
  while (stack.length) closeTable();
  return blocks;
}

// Layout boxes (one column, or a single cell) stay paragraphs, as HTML tables do; other tables become Markdown,
// the first row as header. A merged cell's text sits at its top-left position.
function renderHwpTable({ rows, cols, cells }) {
  const text = (cell) => cell.text.join(" ").replace(/\s+/g, " ").trim();
  const filled = [...cells.values()].filter((c) => text(c));
  if (!filled.length) return "";
  if (cols <= 1 || filled.length === 1) return filled.sort((a, b) => a.r - b.r || a.c - b.c).map(text).join("\n\n");
  const grid = Array.from({ length: rows }, (_, r) => Array.from({ length: cols }, (_, c) => (cells.get(`${r},${c}`) ? text(cells.get(`${r},${c}`)) : "")));
  const nonEmpty = grid.filter((row) => row.some(Boolean));
  const line = (row) => `| ${row.map((v) => v.replace(/\|/g, "\\|")).join(" | ")} |`;
  return [line(nonEmpty[0]), line(Array(cols).fill("---")), ...nonEmpty.slice(1).map(line)].join("\n");
}

function hwp(bytes) {
  let doc;
  try { doc = CFB.read(Buffer.from(bytes), { type: "buffer" }); } catch { throw new Error("Not a readable .hwp file"); }
  const stream = (name) => CFB.find(doc, name)?.content;
  const header = stream("/FileHeader");
  if (!header || !Buffer.from(header).toString("latin1", 0, 17).startsWith("HWP Document File")) throw new Error("Not a Hangul .hwp document (an old Word or Excel file?)");
  const flags = Buffer.from(header).readUInt32LE(36);
  if (flags & 2) throw new Error("This .hwp document is password-protected; it cannot be read");
  if (flags & 4) throw new Error("This .hwp document is distribution-protected (배포용 문서); it cannot be read. Save it as PDF or attach it to your agent directly");
  const compressed = flags & 1;
  const blocks = [];
  let unpacked = 0;
  for (let n = 0; ; n++) {
    const raw = stream(`/BodyText/Section${n}`);
    if (!raw) break;
    const data = compressed ? inflateCapped(raw, MAX_UNPACKED - unpacked) : Buffer.from(raw);
    unpacked += data.length;
    blocks.push(...hwpBlocks(data));
  }
  return blocks.filter(Boolean).join("\n\n");
}

// UTF-16LE text with control codes below 32: 10 is a line break, 13 ends the paragraph, 9 is a tab; codes 1-23
// other than these take 8 code units (an object or field marker) and carry no text.
function paraText(buf) {
  let out = "";
  for (let i = 0; i + 1 < buf.length; ) {
    const c = buf.readUInt16LE(i);
    if (c >= 32) { out += String.fromCharCode(c); i += 2; continue; }
    if (c === 10) out += "\n";
    else if (c === 9) out += "\t";
    else if (c === 30 || c === 31) out += " "; // non-breaking and fixed-width spaces
    i += c === 10 || c === 13 || c === 0 || c >= 24 ? 2 : 16;
  }
  return out;
}

export function officeToMarkdown(bytes, kind) {
  if (kind === "hwp") {
    const markdown = hwp(bytes);
    return { markdown, siteName: "Hangul document" };
  }
  const files = unpack(bytes);
  const markdown = { docx, pptx, xlsx, hwpx }[kind](files).trim();
  const core = files["docProps/core.xml"] || "";
  return {
    markdown,
    title: texts(core, "dc:title"),
    byline: texts(core, "dc:creator"),
    published: texts(core, "dcterms:created"),
    siteName: { docx: "Word document", pptx: "PowerPoint presentation", xlsx: "Excel workbook", hwpx: "Hangul document" }[kind],
  };
}
