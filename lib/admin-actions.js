"use server";
import { revalidatePath } from "next/cache";
import { q, one } from "./db";
import { requireAdmin } from "./auth";
import { saveSetting, SECRET_KEYS } from "./settings";
import { markPaid } from "./orders";
import { saveFile } from "./files";
import { sendMail } from "./mail";
import crypto from "node:crypto";
import { getSetting } from "./settings";
import { notifyAlerts } from "./alerts";

const go = (p) => revalidatePath(p);
const S = (fd, k, n = 300) => String(fd.get(k) ?? "").trim().slice(0, n);
const N = (fd, k) => Number(fd.get(k)) || 0;
async function log(a, what) { await q("INSERT INTO audit(who,what) VALUES($1,$2)", [a.email, what]); }

export async function orderUpdate(fd) {
  const a = await requireAdmin(); const id = N(fd, "id"); const act = S(fd, "act");
  if (act === "paid") await markPaid(id, "manual", "admin:" + a.email);
  else if (["failed", "refunded", "pending"].includes(act)) await q("UPDATE orders SET status=$2 WHERE id=$1", [id, act]);
  else if (["new", "in_progress", "delivered"].includes(act)) await q("UPDATE orders SET work_status=$2 WHERE id=$1", [id, act]);
  else if (act === "notes") await q("UPDATE orders SET notes=$2 WHERE id=$1", [id, S(fd, "notes", 2000)]);
  await log(a, `order ${id} ${act}`); go("/admin/orders");
}
export async function deliver(fd) {
  const a = await requireAdmin(); const id = N(fd, "id");
  const o = await one("SELECT * FROM orders WHERE id=$1", [id]); if (!o) return;
  const f = fd.get("file"); if (!f?.size) return;
  await saveFile(f, { owner: o.user_id, order: id, kind: "deliverable", ext: null });
  await q("UPDATE orders SET work_status='delivered' WHERE id=$1", [id]);
  await sendMail({ to: o.email, subject: `تم تسليم طلبك #${id}`, html: `<p>ملفاتك جاهزة للتنزيل من <a href="${process.env.NEXT_PUBLIC_SITE_URL || ""}/account">حسابك</a>.</p>` });
  await log(a, `deliver ${id}`); go("/admin/orders");
}
export async function productSave(fd) {
  const a = await requireAdmin(); const sku = S(fd, "sku", 60).toLowerCase().replace(/[^a-z0-9-]/g, "-");
  if (!sku) return;
  await q(`INSERT INTO products(sku,name,descr,price_aed,kind,intake,active,sort) VALUES($1,$2,$3,$4,$5,$6,$7,$8)
           ON CONFLICT (sku) DO UPDATE SET name=$2,descr=$3,price_aed=$4,kind=$5,intake=$6,active=$7,sort=$8`,
    [sku, S(fd, "name", 120), S(fd, "descr", 300), N(fd, "price"), S(fd, "kind", 20) || "service", S(fd, "intake", 20) || "none", fd.get("active") === "on", N(fd, "sort") || 100]);
  await log(a, `product ${sku}`); go("/admin/products"); go("/pricing");
}
export async function couponSave(fd) {
  const a = await requireAdmin(); const code = S(fd, "code", 30).toUpperCase().replace(/[^A-Z0-9_-]/g, "");
  if (code) await q("INSERT INTO coupons(code,percent,max_uses,expires_at) VALUES($1,$2,$3,$4) ON CONFLICT (code) DO UPDATE SET percent=$2,max_uses=$3,expires_at=$4,active=TRUE", [code, Math.min(100, N(fd, "percent")), N(fd, "max_uses"), S(fd, "expires") || null]);
  await log(a, `coupon ${code}`); go("/admin/coupons");
}
export async function couponToggle(fd) { await requireAdmin(); await q("UPDATE coupons SET active=NOT active WHERE code=$1", [S(fd, "code")]); go("/admin/coupons"); }
export async function jobAction(fd) {
  const a = await requireAdmin(); const id = N(fd, "id"); const act = S(fd, "act");
  if (act === "approve") { await q("UPDATE jobs SET status='live', expires_at=now() + ($2 * interval '1 day') WHERE id=$1", [id, parseInt(await getSetting("job_expiry_days", "15"), 10) || 15]); await notifyAlerts(id).catch(() => {}); }
  else if (act === "reject") await q("UPDATE jobs SET status='rejected' WHERE id=$1", [id]);
  else if (act === "feature") await q("UPDATE jobs SET featured=NOT featured WHERE id=$1", [id]);
  else if (act === "delete") { await q("DELETE FROM applications WHERE job_id=$1", [id]); await q("DELETE FROM jobs WHERE id=$1", [id]); }
  await log(a, `job ${id} ${act}`); go("/admin/jobs"); go("/find-jobs");
}
function parseCsv(text) {
  const rows = []; let row = [], cur = "", inq = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inq) { if (c === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (c === '"') inq = false; else cur += c; }
    else if (c === '"') inq = true; else if (c === ",") { row.push(cur); cur = ""; } else if (c === "\n" || c === "\r") { if (c === "\r" && text[i + 1] === "\n") i++; row.push(cur); if (row.some((x) => x.trim())) rows.push(row); row = []; cur = ""; } else cur += c;
  }
  row.push(cur); if (row.some((x) => x.trim())) rows.push(row); return rows;
}
export async function hrImport(fd) {
  const a = await requireAdmin(); const f = fd.get("file"); if (!f?.size) return;
  const rows = parseCsv((await f.text()).replace(/^﻿/, "")); const head = rows.shift().map((h) => h.trim().toLowerCase());
  const idx = (k) => head.indexOf(k);
  let n = 0;
  for (const r of rows) {
    const g = (k) => (idx(k) >= 0 ? (r[idx(k)] || "").trim() : "");
    if (!g("person") && !g("email")) continue;
    await q("INSERT INTO hr_contacts(person,title,level,company,city,country,email,phone) VALUES($1,$2,$3,$4,$5,$6,$7,$8)", [g("person"), g("title"), g("level"), g("company"), g("city"), g("country"), g("email"), g("phone")]); n++;
  }
  await log(a, `hr import ${n}`); go("/admin/hr");
}
export async function hrClear() { const a = await requireAdmin(); await q("DELETE FROM hr_opened"); await q("DELETE FROM hr_contacts"); await log(a, "hr clear"); go("/admin/hr"); }
export async function templateSave(fd) {
  const a = await requireAdmin(); const name = S(fd, "name", 80); if (!name) return;
  const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "tpl-" + crypto.randomBytes(3).toString("hex");
  const price = N(fd, "price"); const sku = "tpl-" + slug;
  let fileId = null; const f = fd.get("file"); if (f?.size) fileId = await saveFile(f, { kind: "template", ext: /\.(docx?|pdf|zip)$/i });
  await q("INSERT INTO products(sku,name,price_aed,kind,intake,sort) VALUES($1,$2,$3,'service','none',95) ON CONFLICT (sku) DO UPDATE SET name=$2, price_aed=$3", [sku, name, price]);
  await q("INSERT INTO templates(slug,name,tier,grp,sku,file_id,config) VALUES($1,$2,'premium','premium',$3,$4,$5) ON CONFLICT (slug) DO UPDATE SET name=$2, sku=$3, file_id=COALESCE($4, templates.file_id)", [slug, name, sku, fileId, JSON.stringify({ layout: N(fd, "layout") % 4, color: S(fd, "color", 6) || "0878B8" })]);
  await log(a, `template ${slug}`); go("/admin/templates");
}
export async function templateToggle(fd) { await requireAdmin(); await q("UPDATE templates SET active=NOT active WHERE slug=$1", [S(fd, "slug")]); go("/admin/templates"); }
export async function referralAction(fd) {
  const a = await requireAdmin(); const st = S(fd, "status");
  if (["pending", "approved", "paid", "rejected"].includes(st)) await q("UPDATE referrals SET status=$2 WHERE id=$1", [N(fd, "id"), st]);
  await log(a, `referral ${N(fd, "id")} ${st}`); go("/admin/affiliates");
}
export async function claimAction(fd) {
  const a = await requireAdmin(); const id = N(fd, "id"); const c = await one("SELECT * FROM reward_claims WHERE id=$1", [id]); if (!c) return;
  if (S(fd, "act") === "approve") {
    const code = "REWARD" + crypto.randomBytes(3).toString("hex").toUpperCase();
    await q("INSERT INTO coupons(code,percent,max_uses) VALUES($1,100,1)", [code]);
    await q("UPDATE reward_claims SET status='approved', coupon=$2 WHERE id=$1", [id, code]);
  } else await q("UPDATE reward_claims SET status='rejected' WHERE id=$1", [id]);
  await log(a, `claim ${id}`); go("/admin/affiliates");
}
export async function leadStatus(fd) { await requireAdmin(); await q("UPDATE leads SET status=$2 WHERE id=$1", [N(fd, "id"), S(fd, "status", 20)]); go("/admin/leads"); }
export async function testimonialSave(fd) {
  await requireAdmin(); const act = S(fd, "act");
  if (act === "add") await q("INSERT INTO testimonials(name,role,body) VALUES($1,$2,$3)", [S(fd, "name", 80), S(fd, "role", 80), S(fd, "body", 600)]);
  else if (act === "toggle") await q("UPDATE testimonials SET active=NOT active WHERE id=$1", [N(fd, "id")]);
  else if (act === "delete") await q("DELETE FROM testimonials WHERE id=$1", [N(fd, "id")]);
  go("/admin/testimonials"); go("/");
}
export async function campaignAction(fd) {
  const a = await requireAdmin(); const id = N(fd, "id"); const act = S(fd, "act");
  if (act === "status") await q("UPDATE campaigns SET status=$2 WHERE id=$1", [id, S(fd, "status", 20)]);
  else if (act === "log") await q("INSERT INTO campaign_logs(campaign_id,company,title,method,status) VALUES($1,$2,$3,$4,$5)", [id, S(fd, "company", 120), S(fd, "title", 120), S(fd, "method", 40) || "email", S(fd, "lstatus", 30) || "sent"]);
  else if (act === "import") {
    const f = fd.get("file"); if (f?.size) { const rows = parseCsv((await f.text()).replace(/^﻿/, "")); const head = rows.shift().map((h) => h.trim().toLowerCase()); const ix = (k) => head.indexOf(k);
      for (const r of rows) await q("INSERT INTO campaign_logs(campaign_id,company,title,method,status) VALUES($1,$2,$3,$4,$5)", [id, r[ix("company")] || "", r[ix("title")] || "", r[ix("method")] || "email", r[ix("status")] || "sent"]); }
  }
  await log(a, `campaign ${id} ${act}`); go("/admin/campaigns");
}
export async function userAction(fd) {
  const a = await requireAdmin(); const id = N(fd, "id"); const act = S(fd, "act");
  if (id === a.id) return;
  if (["candidate", "employer", "admin"].includes(act)) await q("UPDATE users SET role=$2 WHERE id=$1", [id, act]);
  else if (act === "toggle") await q("UPDATE users SET active=NOT active WHERE id=$1", [id]);
  await log(a, `user ${id} ${act}`); go("/admin/customers");
}
export async function settingsSave(fd) {
  const a = await requireAdmin();
  for (const [k, v] of fd.entries()) {
    if (k.startsWith("$") || k.startsWith("_has_") || typeof v !== "string") continue;
    if (SECRET_KEYS.includes(k)) { if (v.trim()) await saveSetting(k, v.trim()); }
    else await saveSetting(k, v.trim());
  }
  for (const k of ["pay_manual", "coupon_popup", "auto_approve_jobs"]) if (fd.has("_has_" + k)) await saveSetting(k, fd.get(k) === "on" ? "1" : "0");
  await log(a, "settings"); go("/admin/settings");
}
