#!/usr/bin/env node
/*
 * build_report.js: render a csbmn-doc-analysis report spec (JSON) as a DOCX.
 *
 * Usage:  node build_report.js spec.json out.docx [--allow-style]
 *
 * The spec schema is documented in SKILL.md ("Report spec"). Before writing,
 * the script lints every string in the spec: an em dash or one of the banned
 * filler words stops the build (Kevin's house style) unless --allow-style is
 * given. It also checks that every flag carries a known severity and that a
 * HIGH or MEDIUM flag has at least one source.
 */
const fs = require("fs");
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType,
  ShadingType, BorderStyle, AlignmentType, HeadingLevel, LevelFormat, Header,
  Footer, PageNumber, ExternalHyperlink, TableOfContents, PageBreak,
} = require("docx");

const [specPath, outPath, ...flags] = process.argv.slice(2);
if (!specPath || !outPath) {
  console.error("usage: node build_report.js spec.json out.docx [--allow-style]");
  process.exit(2);
}
const spec = JSON.parse(fs.readFileSync(specPath, "utf8"));

// ---------- lint ----------
const BANNED = ["genuinely", "actually", "honestly", "delve", "robust", "tapestry"];
const problems = [];
(function walk(v, where) {
  if (typeof v === "string") {
    if (v.includes("—")) problems.push(`${where}: em dash`);
    for (const w of BANNED) if (new RegExp(`\\b${w}\\b`, "i").test(v)) problems.push(`${where}: "${w}"`);
    if (/not (just|only) [^.]{1,60}\bbut\b/i.test(v)) problems.push(`${where}: "not just X but Y" construction`);
  } else if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${where}[${i}]`));
  else if (v && typeof v === "object") for (const k of Object.keys(v)) {
    if (k === "url") continue;
    walk(v[k], `${where}.${k}`);
  }
})(spec, "spec");
const SEV = { HIGH: "B42318", MEDIUM: "B54708", OBSERVATION: "475467", POSITIVE: "067647" };
(spec.flags || []).forEach((f, i) => {
  if (!SEV[f.severity]) problems.push(`flags[${i}]: severity "${f.severity}" not one of ${Object.keys(SEV).join(", ")}`);
  if ((f.severity === "HIGH" || f.severity === "MEDIUM") && !(f.sources || []).length)
    problems.push(`flags[${i}]: ${f.severity} flag with no source`);
});
if (problems.length) {
  const fatal = problems.filter(p => p.includes("severity") || p.includes("no source"));
  console.error("Lint:\n  " + problems.join("\n  "));
  if (fatal.length || !flags.includes("--allow-style")) process.exit(1);
}

// ---------- helpers ----------
const FONT = "Arial";
const W = 9360; // US Letter, 1 inch margins
const border = { style: BorderStyle.SINGLE, size: 4, color: "BFBFBF" };
const borders = { top: border, bottom: border, left: border, right: border };
const cellMargins = { top: 60, bottom: 60, left: 100, right: 100 };

const run = (text, o = {}) => new TextRun({ text: String(text ?? ""), font: FONT, ...o });
const para = (children, o = {}) =>
  new Paragraph({ children: Array.isArray(children) ? children : [run(children)], spacing: { after: 120 }, ...o });
const h = (text, level) => new Paragraph({ heading: level, children: [run(text)] });
const bullet = (text) => new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: inline(text), spacing: { after: 60 } });
const link = (label, url) => url
  ? new ExternalHyperlink({ link: url, children: [run(label, { color: "1F4E79", underline: {} })] })
  : run(label);

// Minimal inline markup: **bold** only. Everything else is literal.
function inline(text) {
  return String(text ?? "").split(/(\*\*[^*]+\*\*)/).filter(Boolean).map(s =>
    s.startsWith("**") ? run(s.slice(2, -2), { bold: true }) : run(s));
}

function table(headers, rows, widths) {
  const sum = widths.reduce((a, b) => a + b, 0);
  if (sum !== W) widths = widths.map(w => Math.round(w * W / sum));
  widths[widths.length - 1] += W - widths.reduce((a, b) => a + b, 0);
  const cell = (content, i, head) => new TableCell({
    borders, width: { size: widths[i], type: WidthType.DXA }, margins: cellMargins,
    shading: head ? { fill: "E7EEF5", type: ShadingType.CLEAR, color: "auto" } : undefined,
    children: (Array.isArray(content) && content.length && content[0] instanceof Paragraph)
      ? content
      : [new Paragraph({ children: head ? [run(content, { bold: true, size: 20 })] :
          (Array.isArray(content) ? content : inline(content).map(r => r)), spacing: { after: 0 } })],
  });
  return new Table({
    width: { size: W, type: WidthType.DXA }, columnWidths: widths,
    rows: [
      new TableRow({ tableHeader: true, children: headers.map((t, i) => cell(t, i, true)) }),
      ...rows.map(r => new TableRow({ cantSplit: true, children: r.map((c, i) => cell(c, i, false)) })),
    ],
  });
}

const chip = (sev) => run(` ${sev} `, { bold: true, color: "FFFFFF", size: 18, shading: { type: ShadingType.CLEAR, fill: SEV[sev], color: "auto" } });
const sourcesLine = (sources, label = "Sources: ") => {
  if (!sources || !sources.length) return null;
  const kids = [run(label, { bold: true, size: 20 })];
  sources.forEach((s, i) => {
    if (i) kids.push(run("; ", { size: 20 }));
    kids.push(s.url ? new ExternalHyperlink({ link: s.url, children: [run(s.label, { color: "1F4E79", underline: {}, size: 20 })] }) : run(s.label, { size: 20 }));
  });
  return new Paragraph({ children: kids, spacing: { after: 200 } });
};

// ---------- content ----------
const m = spec.meeting || {};
const body = [];

body.push(new Paragraph({ heading: HeadingLevel.TITLE, children: [run(spec.title || "Board Packet Analysis")] }));
body.push(para([run(`${m.body || ""}${m.title ? ", " + m.title : ""}`, { size: 26, bold: true })]));
body.push(para([run(`Meeting: ${[m.weekday, m.date].filter(Boolean).join(", ")}${m.location ? ", " + m.location : ""}`)]));
body.push(para([run(`Prepared ${spec.prepared || ""} from ${(spec.documents || []).length} document(s) supplied before the meeting.`, { italics: true })]));
if (spec.framing) body.push(para([run(spec.framing, { italics: true, size: 20, color: "555555" })]));

body.push(new TableOfContents("Contents", { hyperlink: true, headingStyleRange: "1-2" }));
body.push(new Paragraph({ children: [new PageBreak()] }));

// At a glance
body.push(h("At a glance", HeadingLevel.HEADING_1));
const counts = Object.keys(SEV).map(s => [s, String((spec.flags || []).filter(f => f.severity === s).length)]);
body.push(table(["Severity", "Items"], counts.map(([s, n]) => [[chip(s)], n]), [3000, 6360]));
body.push(para(""));
(spec.at_a_glance || []).forEach(t => body.push(bullet(t)));

// 1 Documents reviewed
body.push(h("1. Documents reviewed", HeadingLevel.HEADING_1));
if (spec.scope) body.push(para(inline(spec.scope)));
body.push(table(["#", "Document", "Kind", "Pages", "Agenda item"],
  (spec.documents || []).map(d => [d.id, [link(d.title, d.source_url)], d.kind || "", d.pages != null ? String(d.pages) : "", d.agenda_item || ""]),
  [700, 4060, 2300, 900, 1400]));

// 2 Document summaries
body.push(h("2. What each document says", HeadingLevel.HEADING_1));
for (const d of spec.documents || []) {
  body.push(h(`${d.id}. ${d.title}`, HeadingLevel.HEADING_2));
  const meta = [];
  if (d.file) meta.push(`File: ${d.file}`);
  if (d.date) meta.push(`Dated: ${d.date}`);
  if (d.author) meta.push(`From: ${d.author}`);
  if (meta.length) body.push(para([run(meta.join(". ") + ".", { size: 20, color: "555555" })]));
  if (d.purpose) body.push(para([run("Purpose. ", { bold: true }), ...inline(d.purpose)]));
  if (d.action_requested) body.push(para([run("Action asked of the board. ", { bold: true }), ...inline(d.action_requested)]));
  (d.summary || []).forEach(t => body.push(bullet(t)));
  if ((d.figures || []).length) {
    body.push(para([run("Key figures", { bold: true })], { spacing: { before: 120, after: 60 } }));
    body.push(table(["Item", "Amount or value", "Where"], d.figures.map(f => [f.item, f.value, f.where || ""]), [4560, 2800, 2000]));
    body.push(para(""));
  }
  if ((d.gaps || []).length) {
    body.push(para([run("Gaps in this document", { bold: true })], { spacing: { before: 120, after: 60 } }));
    d.gaps.forEach(t => body.push(bullet(t)));
  }
}

// 3 Cross-document checks
body.push(h("3. Cross-document checks", HeadingLevel.HEADING_1));
if ((spec.cross_checks || []).length) {
  body.push(table(["Check", "Result", "Detail", "Documents"],
    spec.cross_checks.map(c => [c.check, [run(c.result, { bold: true, color: c.result === "Ties" ? "067647" : c.result === "Does not tie" ? "B42318" : "475467" })], c.detail || "", (c.docs || []).join(", ")]),
    [2300, 1300, 4060, 1700]));
} else body.push(para("No figures in the set could be compared across documents."));

// 4 Items of concern
body.push(h("4. Items of concern", HeadingLevel.HEADING_1));
if (spec.flags_intro) body.push(para([run(spec.flags_intro, { italics: true, size: 20 })]));
const order = ["HIGH", "MEDIUM", "OBSERVATION", "POSITIVE"];
const flagsSorted = [...(spec.flags || [])].sort((a, b) => order.indexOf(a.severity) - order.indexOf(b.severity));
if (!flagsSorted.length) body.push(para("No items of concern were found in the documents supplied."));
flagsSorted.forEach((f, i) => {
  body.push(new Paragraph({ heading: HeadingLevel.HEADING_3, children: [chip(f.severity), run(`  ${i + 1}. ${f.title}`)] }));
  (Array.isArray(f.body) ? f.body : [f.body]).forEach(t => body.push(para(inline(t))));
  if ((f.docs || []).length) body.push(para([run("Where: ", { bold: true, size: 20 }), run(f.docs.join("; "), { size: 20 })], { spacing: { after: 60 } }));
  const s = sourcesLine(f.sources); if (s) body.push(s);
});

// 5 Questions
body.push(h("5. Questions a board member could ask", HeadingLevel.HEADING_1));
(spec.questions || []).forEach(q => {
  body.push(new Paragraph({ numbering: { reference: "questions", level: 0 }, children: inline(q.question), spacing: { after: 40 } }));
  const why = [q.why, (q.docs || []).length ? `(${q.docs.join(", ")})` : ""].filter(Boolean).join(" ");
  if (why) body.push(new Paragraph({ indent: { left: 720 }, children: [run(why, { size: 20, color: "555555" })], spacing: { after: 120 } }));
});
if (!(spec.questions || []).length) body.push(para("None."));

// 6 Missing
body.push(h("6. What was not in the packet", HeadingLevel.HEADING_1));
if ((spec.absences || []).length) spec.absences.forEach(t => body.push(bullet(t)));
else body.push(para("Nothing expected was found missing."));

// 7 Method
body.push(h("7. Method and limits", HeadingLevel.HEADING_1));
(spec.method || []).forEach(t => body.push(para(inline(t))));

// Appendix
body.push(h("Appendix: sources", HeadingLevel.HEADING_1));
const app = spec.appendix || {};
for (const [title, list] of [["Documents analyzed", app.documents], ["Laws, rules, standards and board policies cited", app.law], ["Other sources", app.other]]) {
  if (!(list || []).length) continue;
  body.push(h(title, HeadingLevel.HEADING_2));
  list.forEach(s => body.push(new Paragraph({ numbering: { reference: "bullets", level: 0 }, children: [link(s.label, s.url), ...(s.note ? [run(`. ${s.note}`)] : [])], spacing: { after: 60 } })));
}

// ---------- document ----------
const doc = new Document({
  creator: "csbmn-doc-analysis",
  title: spec.title || "Board Packet Analysis",
  styles: {
    default: { document: { run: { font: FONT, size: 22 } } },
    paragraphStyles: [
      { id: "Title", name: "Title", basedOn: "Normal", run: { font: FONT, size: 40, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 0, after: 160 }, keepNext: true } },
      { id: "Heading1", name: "Heading 1", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 30, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 320, after: 140 }, keepNext: true, outlineLevel: 0 } },
      { id: "Heading2", name: "Heading 2", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 25, bold: true, color: "1F3A5F" }, paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 } },
      { id: "Heading3", name: "Heading 3", basedOn: "Normal", next: "Normal", quickFormat: true, run: { font: FONT, size: 22, bold: true }, paragraph: { spacing: { before: 200, after: 80 }, keepNext: true, outlineLevel: 2 } },
    ],
  },
  numbering: { config: [
    { reference: "bullets", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
    { reference: "questions", levels: [{ level: 0, format: LevelFormat.DECIMAL, text: "%1.", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } } } }] },
  ] },
  features: { updateFields: true },
  sections: [{
    properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } },
    headers: { default: new Header({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [run(`CSBMN packet analysis | ${m.body || ""} ${m.date || ""}`, { size: 16, color: "777777" })] })] }) },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
      run("AI-Generated Content from official sources. Not warranted for any use. Page ", { size: 16, color: "777777" }),
      new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: 16, color: "777777" }),
    ] })] }) },
    children: body,
  }],
});

Packer.toBuffer(doc).then(buf => { fs.writeFileSync(outPath, buf); console.log(`wrote ${outPath} (${buf.length} bytes)`); });
