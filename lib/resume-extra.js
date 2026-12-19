import { Table, TableRow, TableCell, Paragraph, TextRun, WidthType, ShadingType, BorderStyle, AlignmentType } from "docx";
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NOB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
export const LAYOUT_NAMES = ["Band", "Sidebar", "Rule", "Classic", "Right Panel", "Split Header", "Timeline", "Elegant", "Block"];
export const PALETTES = [["Ocean", "0878B8"], ["Emerald", "088848"], ["Navy", "1F3A5F"], ["Burgundy", "7A1F3D"], ["Slate", "3D4A5C"], ["Teal", "0E7C7B"], ["Amber", "B7791F"], ["Plum", "6B2D5C"], ["Graphite", "222222"], ["Coral", "C2410C"]];
const FONTS = { 4: "Calibri", 5: "Arial", 6: "Calibri", 7: "Georgia", 8: "Arial" };

export function extraLayout(layout, c, D) {
  const F = FONTS[layout] || "Calibri";
  const t = (text, o = {}) => new TextRun({ text, font: F, ...o });
  const p = (ch, o = {}) => new Paragraph({ children: Array.isArray(ch) ? ch : [ch], ...o });
  const bl = (arr) => arr.map((b) => p(t(b, { size: 21 }), { bullet: { level: 0 }, spacing: { after: 40 } }));
  const cell = (children, o = {}) => new TableCell({ borders: NOB, children, ...o });
  const tbl = (cols, cells, extra = {}) => new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: cols, rows: [new TableRow({ children: cells })], ...extra });
  const tint = { type: ShadingType.CLEAR, fill: c, color: "auto" }, light = { type: ShadingType.CLEAR, fill: "F3F5F8", color: "auto" };
  const H = (s, o = {}) => p(t(s, { bold: true, size: 25, color: o.color || c, characterSpacing: o.sp || 0 }), { spacing: { before: 220, after: 70 }, border: o.rule ? { bottom: { style: BorderStyle.SINGLE, size: 6, color: c, space: 2 } } : undefined, shading: o.fill });
  const jobs = (fn) => D.jobs.flatMap((j) => fn(j));
  const plain = (j) => [p([t(j[0], { bold: true, size: 22 }), t("   " + j[1], { size: 20, color: "666666" })], { spacing: { before: 100 } }), ...bl(j[2])];

  if (layout === 4) { // main column + tinted right panel
    const main = [p(t(D.name, { bold: true, size: 48, color: c })), p(t(D.title, { size: 24, color: "555555" }), { spacing: { after: 120 } }), H("Profile", { rule: 1 }), p(t(D.summary, { size: 21 })), H("Experience", { rule: 1 }), ...jobs(plain), H("Education", { rule: 1 }), ...D.edu.map((e) => p([t(e[0], { bold: true, size: 22 }), t("   " + e[1], { size: 20, color: "666666" })]))];
    const side = [H("Contact", { color: "FFFFFF" }), ...D.contact.map((x) => p(t(x, { size: 20, color: "FFFFFF" }), { spacing: { after: 60 } })), H("Skills", { color: "FFFFFF" }), ...D.skills.map((x) => p(t(x, { size: 20, color: "FFFFFF" }), { bullet: { level: 0 } }))];
    return [tbl([6500, 3100], [cell(main, { width: { size: 68, type: WidthType.PERCENTAGE }, margins: { right: 300 } }), cell(side, { width: { size: 32, type: WidthType.PERCENTAGE }, shading: tint, margins: { top: 200, left: 220, right: 160, bottom: 200 } })])];
  }
  if (layout === 5) { // name left / contact right, filled section bars
    const head = tbl([6000, 3600], [cell([p(t(D.name, { bold: true, size: 50, color: c })), p(t(D.title, { size: 24, color: "555555" }))], { width: { size: 62, type: WidthType.PERCENTAGE } }), cell(D.contact.map((x) => p(t(x, { size: 19, color: "444444" }), { alignment: AlignmentType.RIGHT })), { width: { size: 38, type: WidthType.PERCENTAGE } })]);
    const bar = (s) => H(" " + s.toUpperCase(), { color: "FFFFFF", fill: tint, sp: 30 });
    return [head, bar("Profile"), p(t(D.summary, { size: 21 })), bar("Experience"), ...jobs(plain), bar("Education"), ...D.edu.map((e) => p([t(e[0], { bold: true, size: 22 }), t("   " + e[1], { size: 20, color: "666666" })])), bar("Skills"), p(t(D.skills.join("  •  "), { size: 21 }))];
  }
  if (layout === 6) { // timeline: dates in a left column
    const row = (a, b) => tbl([1900, 7700], [cell([p(t(a, { bold: true, size: 20, color: c }))], { width: { size: 20, type: WidthType.PERCENTAGE }, borders: { ...NOB, right: { style: BorderStyle.SINGLE, size: 12, color: c } } }), cell(b, { width: { size: 80, type: WidthType.PERCENTAGE }, margins: { left: 200, bottom: 120 } })]);
    return [p(t(D.name, { bold: true, size: 52, color: c })), p(t(D.title + "   |   " + D.contact.join("  •  "), { size: 20, color: "555555" }), { spacing: { after: 160 } }), H("Profile"), p(t(D.summary, { size: 21 })), H("Experience"),
      ...D.jobs.map((j) => row(j[1], [p(t(j[0], { bold: true, size: 22 })), ...bl(j[2])])), H("Education"), ...D.edu.map((e) => row(e[1], [p(t(e[0], { bold: true, size: 22 }))])), H("Skills"), p(t(D.skills.join("  •  "), { size: 21 }))];
  }
  if (layout === 7) { // elegant serif, spaced capitals, hairlines
    const S = (s) => p(t(s.toUpperCase(), { size: 20, color: c, bold: true, characterSpacing: 60 }), { spacing: { before: 280, after: 80 }, border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: "BBBBBB", space: 3 } } });
    return [p(t(D.name.toUpperCase(), { size: 46, color: "222222", characterSpacing: 50 }), { alignment: AlignmentType.CENTER }), p(t(D.title, { size: 22, italics: true, color: c }), { alignment: AlignmentType.CENTER }), p(t(D.contact.join("   ·   "), { size: 18, color: "777777" }), { alignment: AlignmentType.CENTER, spacing: { after: 120 } }),
      S("Profile"), p(t(D.summary, { size: 21 })), S("Experience"), ...jobs(plain), S("Education"), ...D.edu.map((e) => p([t(e[0], { bold: true, size: 22 }), t("   " + e[1], { size: 20, color: "666666" })])), S("Skills"), p(t(D.skills.join("  ·  "), { size: 21 }))];
  }
  // 8: bold block — large initials tile + shaded summary box
  const ini = D.name.split(/\s+/).map((w) => w[0]).slice(0, 2).join("").toUpperCase();
  const head = tbl([1700, 7900], [cell([p(t(ini, { bold: true, size: 64, color: "FFFFFF" }), { alignment: AlignmentType.CENTER })], { width: { size: 18, type: WidthType.PERCENTAGE }, shading: tint, margins: { top: 160, bottom: 160 } }), cell([p(t(D.name, { bold: true, size: 44, color: "222222" })), p(t(D.title, { size: 23, color: c, bold: true })), p(t(D.contact.join("  |  "), { size: 18, color: "666666" }))], { width: { size: 82, type: WidthType.PERCENTAGE }, margins: { left: 240 } })]);
  const box = tbl([9600], [cell([p(t(D.summary, { size: 21 }))], { shading: light, margins: { top: 140, bottom: 140, left: 200, right: 200 } })]);
  return [head, p(t(""), { spacing: { after: 100 } }), box, H("Experience", { rule: 1 }), ...jobs(plain), H("Education", { rule: 1 }), ...D.edu.map((e) => p([t(e[0], { bold: true, size: 22 }), t("   " + e[1], { size: 20, color: "666666" })])), H("Skills", { rule: 1 }), p(t(D.skills.join("  •  "), { size: 21 }))];
}
