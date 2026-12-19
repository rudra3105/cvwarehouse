import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const s = new URL(req.url).searchParams;
  const where = [], p = [];
  const add = (c, v) => { p.push(v); where.push(c.replaceAll("?", "$" + p.length)); };
  if (s.get("country")) add("country=?", s.get("country"));
  if (s.get("level")) add("level ILIKE ?", s.get("level"));
  if (s.get("q")) add("(title ILIKE ? OR company ILIKE ?)", `%${s.get("q")}%`);
  const W = where.length ? "WHERE " + where.join(" AND ") : "";
  const total = (await one(`SELECT COUNT(*)::int AS n FROM hr_contacts ${W}`, p)).n;
  const access = u.role === "admin" || !!(await one("SELECT 1 AS x FROM entitlements WHERE user_id=$1 AND kind='hr_search'", [u.id]));
  const credits = (await one("SELECT COALESCE(SUM(qty),0)::int AS n FROM entitlements WHERE user_id=$1 AND kind='hr_open'", [u.id])).n;
  let rows = [];
  if (access) {
    const page = Math.max(1, Number(s.get("page")) || 1);
    rows = await q(`SELECT id, person, title, company, city, email, phone FROM hr_contacts ${W} ORDER BY id LIMIT 10 OFFSET ${(page - 1) * 10}`, p);
    const opened = new Set((await q("SELECT contact_id FROM hr_opened WHERE user_id=$1", [u.id])).map((r) => r.contact_id));
    rows = rows.map((r) => (opened.has(r.id) || u.role === "admin" ? { ...r, opened: true } : { ...r, email: undefined, phone: undefined }));
  }
  return NextResponse.json({ total, access, credits, rows });
}
