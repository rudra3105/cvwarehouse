"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { q, one } from "./db";
import { requireAdmin } from "./auth";
import { MODS, slugify } from "./cms";
import { saveFile } from "./files";
import { bust } from "./site";

const S = (v, n = 20000) => String(v ?? "").trim().slice(0, n);
function touch(m, name) { bust(); revalidatePath(`/admin/m/${name}`); for (const p of m.paths || []) revalidatePath(p); revalidatePath("/", "layout"); }

export async function cmsSave(fd) {
  const a = await requireAdmin(); const name = S(fd.get("mod"), 40), m = MODS[name]; if (!m || !m.fields.length) return;
  const id = Number(fd.get("id")) || 0; const cols = [], vals = [];
  for (const f of m.fields) {
    let v;
    if (f.t === "bool") v = fd.get(f.n) === "on";
    else if (f.t === "number") v = Number(fd.get(f.n)) || 0;
    else if (f.t === "image") {
      v = S(fd.get(f.n), 500); const file = fd.get("file__" + f.n);
      if (file && file.size) { const fid = await saveFile(file, { owner: a.id, kind: "public", ext: /\.(png|jpe?g|gif|webp|svg|avif)$/i }); v = `/api/files/${fid}`; }
    } else if (f.t === "date") { v = S(fd.get(f.n), 30); if (!v) continue; }
    else v = S(fd.get(f.n), f.t === "html" ? 200000 : 4000);
    if (f.req && !v && f.t !== "bool") throw new Error(`${f.l} is required`);
    cols.push(f.n); vals.push(v);
  }
  if (m.where) { cols.push(m.where); vals.push(m.whereVal); }
  if (name === "blog" || name === "news") {
    const i = cols.indexOf("slug"); let slug = slugify(vals[i] || vals[cols.indexOf("title")]);
    const dup = await one("SELECT id FROM posts WHERE type=$1 AND slug=$2 AND id<>$3", [m.whereVal, slug, id]); if (dup) slug += "-" + Date.now().toString(36).slice(-4);
    vals[i] = slug;
  }
  if (name === "banners" || name === "courses" || name === "slides") { /* uploads handled above */ }
  if (id) await q(`UPDATE ${m.table} SET ${cols.map((c, i) => `${c}=$${i + 1}`).join(",")} WHERE id=$${cols.length + 1}`, [...vals, id]);
  else await q(`INSERT INTO ${m.table}(${cols.join(",")}) VALUES(${cols.map((_, i) => "$" + (i + 1)).join(",")})`, vals);
  await q("INSERT INTO audit(who,what) VALUES($1,$2)", [a.email, `${name} ${id ? "update " + id : "create"}`]);
  touch(m, name); redirect(`/admin/m/${name}?saved=1`);
}
export async function cmsDelete(fd) {
  const a = await requireAdmin(); const name = S(fd.get("mod"), 40), m = MODS[name]; if (!m) return;
  await q(`DELETE FROM ${m.table} WHERE id=$1`, [Number(fd.get("id")) || 0]);
  await q("INSERT INTO audit(who,what) VALUES($1,$2)", [a.email, `${name} delete ${fd.get("id")}`]);
  touch(m, name); redirect(`/admin/m/${name}?deleted=1`);
}
export async function cmsToggle(fd) {
  await requireAdmin(); const name = S(fd.get("mod"), 40), m = MODS[name]; const col = S(fd.get("col"), 30);
  if (!m || !m.fields.some((f) => f.n === col && f.t === "bool")) return;
  await q(`UPDATE ${m.table} SET ${col}=NOT ${col} WHERE id=$1`, [Number(fd.get("id")) || 0]);
  touch(m, name);
}
export async function cmsStatus(fd) { // quick status change (reviews, posts)
  await requireAdmin(); const name = S(fd.get("mod"), 40), m = MODS[name]; const st = S(fd.get("status"), 20);
  if (!m || !m.fields.some((f) => f.n === "status")) return;
  await q(`UPDATE ${m.table} SET status=$2 WHERE id=$1`, [Number(fd.get("id")) || 0, st]); touch(m, name);
}
