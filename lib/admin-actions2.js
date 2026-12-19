"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import crypto from "node:crypto";
import { q, one } from "./db";
import { requireAdmin, hashPassword, checkPassword, createUser, sign } from "./auth";
import { saveSetting, SECRET_KEYS } from "./settings";
import { saveFile } from "./files";
import { sendMail, mailEnabled } from "./mail";
import { slugify } from "./cms";
import { bust } from "./site";
import { importFeed } from "./feeds";
import { eraseUser } from "./gdpr";
import { NAV } from "./nav";
import { pages as staticPages, legal } from "./pages";

const S = (v, n = 4000) => String(v ?? "").trim().slice(0, n);
const N = (v) => Number(v) || 0;
const aud = (a, w) => q("INSERT INTO audit(who,what) VALUES($1,$2)", [a.email, w]);
const RESERVED = new Set(["admin", "api", "pricing", "faq", "contact", "find-jobs", "jobs", "post-job-free", "sign-in", "register", "account", "checkout", "blog", "news", "courses", "verify", "forgot", "reset", "sitemap.xml", "robots.txt", "typing-test-online", "iq-test-free", "organization-health-check", "organizational-fit-index", "gratuity-calculator-uae-GCC", "_next", ...Object.keys(staticPages), ...Object.keys(legal)]);

/* ---------- generic settings form ---------- */
export async function saveSettings(fd) {
  const a = await requireAdmin(); const keys = S(fd.get("_keys")).split(",").filter(Boolean), bools = S(fd.get("_bools")).split(",").filter(Boolean), back = S(fd.get("_back"), 80) || "/admin/settings";
  for (const k of keys) { if (k.startsWith("_") || k.startsWith("$")) continue; if (bools.includes(k)) await saveSetting(k, fd.get(k) === "on" ? "1" : "0"); else { const v = S(fd.get(k), 30000); if (SECRET_KEYS.includes(k) && !v) continue; await saveSetting(k, v); } }
  await aud(a, "settings " + keys.slice(0, 5).join(",")); bust(); revalidatePath("/", "layout"); redirect(back + "?saved=1");
}
export async function appearanceSave(fd) {
  const a = await requireAdmin();
  for (const k of ["color_blue", "color_green"]) { const v = S(fd.get(k), 9); if (/^#[0-9a-fA-F]{6}$/.test(v)) await saveSetting(k, v); }
  await saveSetting("show_logo", fd.get("show_logo") === "on" ? "1" : "0");
  const f = fd.get("logo_file"); if (f?.size) { const id = await saveFile(f, { owner: a.id, kind: "public", ext: /\.(png|jpe?g|webp|svg)$/i }); await saveSetting("logo_url", `/api/files/${id}`); }
  else if (fd.get("logo_clear") === "on") await saveSetting("logo_url", "");
  await aud(a, "appearance"); bust(); revalidatePath("/", "layout"); redirect("/admin/appearance?saved=1");
}
export async function textsSave(fd) {
  const a = await requireAdmin();
  for (const [k, v] of fd.entries()) { if (!k.startsWith("t:")) continue; const key = k.slice(2), val = S(v, 3000); if (val) await q("INSERT INTO texts(key,value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2", [key, val]); else await q("DELETE FROM texts WHERE key=$1", [key]); }
  await aud(a, "texts"); bust(); revalidatePath("/", "layout"); redirect("/admin/texts?saved=1");
}

/* ---------- CMS pages tree ---------- */
export async function pageSave(fd) {
  const a = await requireAdmin(); const id = N(fd.get("id")); const title = S(fd.get("title"), 200); if (!title) redirect("/admin/pages?err=Title+is+required");
  const slug = slugify(S(fd.get("slug"), 80) || title);
  const cur = id ? await one("SELECT builtin,slug FROM cms_pages WHERE id=$1", [id]) : null;
  if (cur?.builtin && slug !== cur.slug) redirect(`/admin/pages?edit=${id}&err=${encodeURIComponent("Built-in pages keep their address (it is used across the site)")}`);
  if (RESERVED.has(slug) && !cur?.builtin) redirect(`/admin/pages?${id ? "edit=" + id : "new=1"}&err=${encodeURIComponent(`“${slug}” is a reserved address — choose another slug`)}`);
  if (await one("SELECT 1 FROM cms_pages WHERE slug=$1 AND id<>$2", [slug, id])) redirect(`/admin/pages?${id ? "edit=" + id : "new=1"}&err=${encodeURIComponent("That slug is already used by another page")}`);
  let parent = N(fd.get("parent_id")) || null; if (parent === id) parent = null;
  const v = [parent, slug, title, (fd.has("body") ? S(fd.get("body"), 300000) : null), S(fd.get("meta_title"), 200), S(fd.get("meta_desc"), 400), fd.get("in_menu") === "on", fd.get("in_footer") === "on", fd.get("active") === "on", S(fd.get("lead"), 400), S(fd.get("ext"), 10).replace(/[^a-z0-9]/gi, "").toLowerCase()];
  if (id) await q("UPDATE cms_pages SET parent_id=$1,slug=$2,title=$3,body=COALESCE($4,body),meta_title=$5,meta_desc=$6,in_menu=$7,in_footer=$8,active=$9,lead=$10,ext=$11,updated_at=now() WHERE id=$12", [...v, id]);
  else { const mx = await one("SELECT COALESCE(MAX(sort),0)+10 AS s FROM cms_pages"); await q("INSERT INTO cms_pages(parent_id,slug,title,body,meta_title,meta_desc,in_menu,in_footer,active,lead,ext,sort) VALUES($1,$2,$3,COALESCE($4,''),$5,$6,$7,$8,$9,$10,$11,$12)", [...v, mx.s]); }
  await aud(a, "page " + slug); bust(); revalidatePath("/", "layout"); revalidatePath("/" + slug); redirect("/admin/pages?saved=1");
}
export async function pageOp(fd) {
  const a = await requireAdmin(); const id = N(fd.get("id")), op = S(fd.get("op"), 20); const p = await one("SELECT * FROM cms_pages WHERE id=$1", [id]); if (!p) return;
  if (op === "active") await q("UPDATE cms_pages SET active=NOT active WHERE id=$1", [id]);
  else if (op === "menu") await q("UPDATE cms_pages SET in_menu=NOT in_menu WHERE id=$1", [id]);
  else if (op === "footer") await q("UPDATE cms_pages SET in_footer=NOT in_footer WHERE id=$1", [id]);
  else if (op === "default") { await q("UPDATE cms_pages SET is_default=(id=$1 AND NOT is_default)", [id]); revalidatePath("/"); }
  else if (op === "delete") { await q("UPDATE cms_pages SET parent_id=$2 WHERE parent_id=$1", [id, p.parent_id]); await q("DELETE FROM cms_pages WHERE id=$1", [id]); }
  else if (op === "ext") { await q("UPDATE cms_pages SET ext=$2 WHERE id=$1", [id, S(fd.get("ext"), 10).replace(/[^a-z0-9]/gi, "").toLowerCase()]); }
  else if (op === "up" || op === "down") {
    const sib = await q("SELECT id FROM cms_pages WHERE parent_id IS NOT DISTINCT FROM $1 ORDER BY sort,id", [p.parent_id]); const ids = sib.map((x) => x.id), i = ids.indexOf(id), j = op === "up" ? i - 1 : i + 1;
    if (j >= 0 && j < ids.length) { [ids[i], ids[j]] = [ids[j], ids[i]]; for (let k = 0; k < ids.length; k++) await q("UPDATE cms_pages SET sort=$2 WHERE id=$1", [ids[k], (k + 1) * 10]); }
  }
  await aud(a, `page ${p.slug} ${op}`); bust(); revalidatePath("/", "layout"); revalidatePath("/" + p.slug); redirect("/admin/pages");
}

/* ---------- users, admins, groups ---------- */
export async function userOp(fd) {
  const a = await requireAdmin(); const id = N(fd.get("id")), op = S(fd.get("op"), 20), back = S(fd.get("_back"), 120) || "/admin/users";
  if (id === a.id && op !== "noop") redirect(back);
  if (op === "toggle") await q("UPDATE users SET active=NOT active WHERE id=$1", [id]);
  else if (["candidate", "employer"].includes(op)) await q("UPDATE users SET role=$2 WHERE id=$1 AND role<>'admin'", [id, op]);
  else if (op === "erase") await eraseUser(id);
  await aud(a, `user ${id} ${op}`); redirect(back);
}
export async function adminSave(fd) {
  const a = await requireAdmin(); const email = S(fd.get("email"), 200).toLowerCase(), name = S(fd.get("name"), 100), pw = S(fd.get("password"), 200), group = N(fd.get("group")) || null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) redirect("/admin/admins?err=Invalid+e-mail");
  const ex = await one("SELECT id FROM users WHERE email=$1", [email]);
  if (ex) { if (ex.id === a.id) redirect("/admin/admins?err=You+cannot+change+your+own+group"); await q("UPDATE users SET role='admin', admin_group=$2, active=TRUE" + (pw ? ", pw_hash=$3" : "") + " WHERE id=$1", pw ? [ex.id, group, hashPassword(pw)] : [ex.id, group]); }
  else { if (pw.length < 8) redirect("/admin/admins?err=Password+must+be+at+least+8+characters"); const u = await createUser({ email, name: name || "Admin", role: "admin", password: pw }); await q("UPDATE users SET admin_group=$2 WHERE id=$1", [u.id, group]); }
  await aud(a, "admin " + email); redirect("/admin/admins?saved=1");
}
export async function adminOp(fd) {
  const a = await requireAdmin(); const id = N(fd.get("id")); if (id === a.id) redirect("/admin/admins?err=You+cannot+modify+yourself+here");
  const op = S(fd.get("op"), 20);
  if (op === "demote") await q("UPDATE users SET role='candidate', admin_group=NULL WHERE id=$1", [id]);
  else if (op === "toggle") await q("UPDATE users SET active=NOT active WHERE id=$1", [id]);
  else if (op === "group") await q("UPDATE users SET admin_group=$2 WHERE id=$1", [id, N(fd.get("group")) || null]);
  await aud(a, `admin ${id} ${op}`); redirect("/admin/admins?saved=1");
}
export async function groupSave(fd) {
  const a = await requireAdmin(); const id = N(fd.get("id")), name = S(fd.get("name"), 60); if (!name) redirect("/admin/groups");
  const perms = NAV.map((g) => g.id).filter((k) => k !== "home" && fd.get("p_" + k) === "on");
  try { if (id) await q("UPDATE groups SET name=$2, perms=$3 WHERE id=$1", [id, name, JSON.stringify(perms)]); else await q("INSERT INTO groups(name,perms) VALUES($1,$2)", [name, JSON.stringify(perms)]); } catch { redirect("/admin/groups?err=Group+name+already+exists"); }
  await aud(a, "group " + name); redirect("/admin/groups?saved=1");
}
export async function groupDelete(fd) { const a = await requireAdmin(); const id = N(fd.get("id")); await q("UPDATE users SET admin_group=NULL WHERE admin_group=$1", [id]); await q("DELETE FROM groups WHERE id=$1", [id]); await aud(a, "group delete " + id); redirect("/admin/groups?saved=1"); }
export async function changePassword(fd) {
  const a = await requireAdmin(); const u = await one("SELECT pw_hash FROM users WHERE id=$1", [a.id]);
  const cur = S(fd.get("current"), 200), n1 = S(fd.get("new"), 200), n2 = S(fd.get("again"), 200);
  if (!checkPassword(cur, u.pw_hash)) redirect("/admin/password?err=Current+password+is+incorrect");
  if (n1.length < 8) redirect("/admin/password?err=New+password+must+be+at+least+8+characters");
  if (n1 !== n2) redirect("/admin/password?err=New+passwords+do+not+match");
  await q("UPDATE users SET pw_hash=$2 WHERE id=$1", [a.id, hashPassword(n1)]); await aud(a, "password changed"); redirect("/admin/password?saved=1");
}

/* ---------- money, files, jobs, misc ---------- */
export async function creditsGrant(fd) {
  const a = await requireAdmin(); const email = S(fd.get("email"), 200).toLowerCase(), kind = S(fd.get("kind"), 20), qty = Math.max(1, Math.min(10000, N(fd.get("qty"))));
  const u = await one("SELECT id FROM users WHERE email=$1", [email]); if (!u) redirect("/admin/credits?err=No+account+with+that+e-mail");
  if (!["hr_open", "hr_search", "job_featured"].includes(kind)) redirect("/admin/credits");
  await q("INSERT INTO entitlements(user_id,kind,qty) VALUES($1,$2,$3)", [u.id, kind, kind === "hr_search" ? 1 : qty]); await aud(a, `grant ${kind}x${qty} to ${email}`); redirect("/admin/credits?saved=1");
}
export async function fileDelete(fd) { const a = await requireAdmin(); const id = N(fd.get("id")); await q("DELETE FROM files WHERE id=$1", [id]); await aud(a, "file delete " + id); redirect("/admin/files?deleted=1"); }
export async function appStatus(fd) { await requireAdmin(); await q("UPDATE applications SET status=$2 WHERE id=$1", [N(fd.get("id")), S(fd.get("status"), 20)]); revalidatePath("/admin/applications"); }
export async function leadOp(fd) { await requireAdmin(); const id = N(fd.get("id")); if (S(fd.get("op")) === "delete") await q("DELETE FROM leads WHERE id=$1", [id]); else await q("UPDATE leads SET status=$2 WHERE id=$1", [id, S(fd.get("status"), 20) || "done"]); revalidatePath("/admin/messages"); redirect("/admin/messages"); }
export async function feedImport(fd) { const a = await requireAdmin(); const f = await one("SELECT * FROM feeds WHERE id=$1", [N(fd.get("id"))]); if (f) { await importFeed(f); await aud(a, "feed import " + f.name); } revalidatePath("/find-jobs"); redirect("/admin/m/feeds?saved=1"); }
export async function tagOp(fd) {
  const a = await requireAdmin(); const t = S(fd.get("tag"), 60), to = S(fd.get("to"), 60), op = S(fd.get("op"), 10);
  const rows = await q("SELECT id,tags FROM posts WHERE tags ILIKE $1", [`%${t}%`]);
  for (const r of rows) { const list = r.tags.split(/[,،]/).map((x) => x.trim()).filter(Boolean); const out = list.flatMap((x) => (x === t ? (op === "rename" && to ? [to] : []) : [x])); await q("UPDATE posts SET tags=$2 WHERE id=$1", [r.id, [...new Set(out)].join(", ")]); }
  await aud(a, `tag ${op} ${t}`); revalidatePath("/blog"); redirect("/admin/tags?saved=1");
}
export async function newsletterSend(fd) {
  const a = await requireAdmin(); const subject = S(fd.get("subject"), 200), body = S(fd.get("body"), 100000); if (!subject || !body) redirect("/admin/newsletter?err=Subject+and+message+are+required");
  if (!(await mailEnabled())) redirect("/admin/newsletter?err=Paste+a+Resend+API+key+in+Settings+%E2%86%92+Configuration+first");
  const subs = await q("SELECT email FROM subscribers WHERE active ORDER BY id LIMIT 500"); const base = process.env.NEXT_PUBLIC_SITE_URL || ""; let sent = 0;
  for (const s of subs) { const tok = await sign({ unsub: s.email }, 60 * 60 * 24 * 365 * 3); if (await sendMail({ to: s.email, subject, html: `${body}<hr><p style="font-size:12px;color:#888"><a href="${base}/api/subscribe?off=${encodeURIComponent(tok)}">إلغاء الاشتراك</a></p>` })) sent++; }
  await q("INSERT INTO newsletters(subject,body,sent) VALUES($1,$2,$3)", [subject, body, sent]); await aud(a, `newsletter sent ${sent}`); redirect(`/admin/newsletter?sent=${sent}`);
}

export async function autopilotAdmin(fd) {
  const a = await requireAdmin(); const act = S(fd.get("act"), 20);
  if (act === "free") { await saveSetting("autopilot_free", fd.get("on") === "1" ? "1" : "0"); await aud(a, "autopilot free access " + fd.get("on")); }
  if (act === "run") { const { runAutopilot } = await import("./autopilot"); const r = await runAutopilot(); redirect(`/admin/autopilot?saved=1&ran=${r.applied}-${r.manual}`); }
  if (act === "stop") await q("UPDATE autopilot SET active=FALSE WHERE user_id=$1", [N(fd.get("id"))]);
  revalidatePath("/admin/autopilot"); redirect("/admin/autopilot?saved=1");
}

export async function importBuiltinPages() {
  const a = await requireAdmin(); const { importBuiltins } = await import("./builtin"); const n = await importBuiltins();
  await aud(a, "import built-in pages " + n); bust(); revalidatePath("/", "layout"); redirect("/admin/pages?saved=1&imported=" + n);
}
