import { q, one } from "./db";
import { pages, legal } from "./pages";
import { waLink } from "./content";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const blk = (n) => `<div data-block="${n}"></div>`;

function pageHtml(p) {
  const o = [];
  if (p.cta) { const h = p.cta.href?.startsWith("WA:") ? waLink(p.cta.href.slice(3)) : p.cta.href; o.push(`<p><a class="btn clay" href="${esc(h)}">${esc(p.cta.label)}</a></p>`); }
  if (p.facts) o.push(`<div class="facts">${p.facts.map(([n, l]) => `<div><b class="num">${esc(n)}</b><span>${esc(l)}</span></div>`).join("")}</div>`);
  for (const s of p.sections || []) o.push(`<h2>${esc(s.h)}</h2>` + (s.p ? `<p>${esc(s.p)}</p>` : "") + (s.list ? `<ul>${s.list.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>` : ""));
  if (p.steps) o.push(`<h2>الخطوات</h2><ol>${p.steps.map(([t, d]) => `<li><b>${esc(t)}</b> — ${esc(d)}</li>`).join("")}</ol>`);
  if (p.packages) o.push(blk("packages")); if (p.prices) o.push(blk("prices")); if (p.plans) o.push(blk("plans")); if (p.templates) o.push(blk("templates")); if (p.hrsearch) o.push(blk("hrsearch"));
  if (p.faqs) o.push(`<h2>أسئلة حول هذه الخدمة</h2><div class="faq">${p.faqs.map(([a, b]) => `<details><summary>${esc(a)}</summary><p>${esc(b)}</p></details>`).join("")}</div>`);
  return o.join("\n");
}
function legalHtml(p) {
  return p.blocks.map(([h, t]) => `<h2>${esc(h)}</h2><p>${esc(t)}</p>`).join("\n") + (p.full ? `<p>النص الكامل والملزم: <a href="${esc(p.full)}" target="_blank" rel="noopener noreferrer">الموقع الرسمي</a></p>` : "");
}
export const BUILTIN_SLUGS = () => [...Object.keys(pages), ...Object.keys(legal)];

// Copies built-in pages into cms_pages so they can be edited like any other page. Safe to call repeatedly (only adds missing ones).
export async function importBuiltins() {
  let n = 0, sort = 1000;
  for (const [slug, p] of [...Object.entries(pages), ...Object.entries(legal)]) {
    sort += 10;
    if (await one("SELECT 1 AS x FROM cms_pages WHERE slug=$1", [slug])) continue;
    const body = pages[slug] ? pageHtml(p) : legalHtml(p);
    await q("INSERT INTO cms_pages(slug,title,lead,body,meta_title,meta_desc,builtin,sort) VALUES($1,$2,$3,$4,$5,$6,TRUE,$7)", [slug, p.title, p.lead || "", body, p.title, (p.lead || "").slice(0, 300), sort]); n++;
  }
  return n;
}
