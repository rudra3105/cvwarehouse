import { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, ShadingType, BorderStyle, AlignmentType } from "docx";

import { extraLayout } from "./resume-extra";
const NONE = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NOB = { top: NONE, bottom: NONE, left: NONE, right: NONE };
const FONT = "Calibri";
const t = (text, o = {}) => new TextRun({ text, font: FONT, ...o });
const p = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children], ...o });

const DATA = {
  name: "Your Full Name", title: "Professional Title", contact: ["+971 50 000 0000", "name@email.com", "Dubai, UAE", "linkedin.com/in/yourname"],
  summary: "Results-driven professional with experience delivering measurable outcomes. Replace this paragraph with two or three lines on your strengths, sector and the roles you target.",
  jobs: [
    ["Job Title, Company Name", "2021 – Present", ["Led a team of 6 and delivered a project 15% under budget", "Increased monthly revenue by 22% through a new onboarding process", "Introduced weekly reporting that cut turnaround time by 30%"]],
    ["Job Title, Company Name", "2018 – 2021", ["Managed 40+ client accounts with a 95% retention rate", "Streamlined a manual process, saving 12 hours per week"]],
  ],
  edu: [["Degree, University Name", "2014 – 2018"]],
  skills: ["Stakeholder management", "Excel & reporting", "Project planning", "Arabic (native)", "English (fluent)"],
};

const heading = (s, color, style) => {
  const label = style === 3 ? s.toUpperCase() : s;
  return p(t(label, { bold: true, size: 26, color, characterSpacing: style === 3 ? 40 : 0 }), {
    spacing: { before: 240, after: 80 },
    border: style === 2 ? { left: { style: BorderStyle.SINGLE, size: 24, color, space: 6 } } : { bottom: { style: BorderStyle.SINGLE, size: 6, color, space: 2 } },
  });
};
const bullets = (arr) => arr.map((b) => p(t(b, { size: 21 }), { bullet: { level: 0 }, spacing: { after: 40 } }));
const jobBlock = (j) => [p([t(j[0], { bold: true, size: 22 }), t("   " + j[1], { size: 20, color: "666666" })], { spacing: { before: 100 } }), ...bullets(j[2])];
const body = (color, style) => [
  heading("Profile", color, style), p(t(DATA.summary, { size: 21 })),
  heading("Experience", color, style), ...DATA.jobs.flatMap(jobBlock),
  heading("Education", color, style), ...DATA.edu.map((e) => p([t(e[0], { bold: true, size: 22 }), t("   " + e[1], { size: 20, color: "666666" })])),
  heading("Skills", color, style), p(t(DATA.skills.join("  •  "), { size: 21 })),
];

export async function buildResume(cfg) {
  const c = (cfg.color || "0878B8").replace("#", "");
  const layout = cfg.layout ?? 0;
  let children;
  if (layout === 0) { // colour band header
    const band = new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: [new TableRow({ children: [new TableCell({ borders: NOB, shading: { type: ShadingType.CLEAR, fill: c, color: "auto" }, margins: { top: 240, bottom: 240, left: 300, right: 300 }, children: [p(t(DATA.name, { bold: true, size: 52, color: "FFFFFF" })), p(t(DATA.title, { size: 26, color: "FFFFFF" })), p(t(DATA.contact.join("   |   "), { size: 19, color: "FFFFFF" }), { spacing: { before: 80 } })] })] })] });
    children = [band, ...body(c, 0)];
  } else if (layout === 1) { // sidebar table
    const side = [p(t(DATA.name, { bold: true, size: 36, color: c })), p(t(DATA.title, { size: 22 }), { spacing: { after: 160 } }), heading("Contact", c, 1), ...DATA.contact.map((x) => p(t(x, { size: 20 }))), heading("Skills", c, 1), ...DATA.skills.map((x) => p(t(x, { size: 20 }), { bullet: { level: 0 } }))];
    const main = [heading("Profile", c, 1), p(t(DATA.summary, { size: 21 })), heading("Experience", c, 1), ...DATA.jobs.flatMap(jobBlock), heading("Education", c, 1), ...DATA.edu.map((e) => p([t(e[0], { bold: true, size: 22 }), t("   " + e[1], { size: 20, color: "666666" })]))];
    children = [new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, columnWidths: [3000, 6600], rows: [new TableRow({ children: [new TableCell({ width: { size: 31, type: WidthType.PERCENTAGE }, borders: NOB, shading: { type: ShadingType.CLEAR, fill: "F2F5F8", color: "auto" }, margins: { top: 200, bottom: 200, left: 200, right: 200 }, children: side }), new TableCell({ width: { size: 69, type: WidthType.PERCENTAGE }, borders: NOB, margins: { left: 300 }, children: main })] })] })];
  } else if (layout === 2) { // left rule headings
    children = [p(t(DATA.name, { bold: true, size: 52, color: c })), p(t(DATA.title, { size: 26, color: "444444" })), p(t(DATA.contact.join("  •  "), { size: 19, color: "666666" }), { spacing: { after: 120 } }), ...body(c, 2)];
  } else if (layout >= 4) {
    children = extraLayout(layout, c, DATA);
  } else { // centred classic
    children = [p(t(DATA.name, { bold: true, size: 48, color: c }), { alignment: AlignmentType.CENTER }), p(t(DATA.title, { size: 24 }), { alignment: AlignmentType.CENTER }), p(t(DATA.contact.join("  |  "), { size: 19, color: "666666" }), { alignment: AlignmentType.CENTER, spacing: { after: 120 } }), ...body(c, 3)];
  }
  const doc = new Document({ creator: "CV Warehouse", title: cfg.name || "Resume", sections: [{ properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 720, bottom: 720, left: 850, right: 850 } } }, children }] });
  return Packer.toBuffer(doc);
}
