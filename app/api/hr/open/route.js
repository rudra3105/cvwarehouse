import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await req.json().catch(() => ({}));
  const c = await one("SELECT * FROM hr_contacts WHERE id=$1", [Number(id)]);
  if (!c) return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  const credits = async () => (await one("SELECT COALESCE(SUM(qty),0)::int AS n FROM entitlements WHERE user_id=$1 AND kind='hr_open'", [u.id])).n;
  if (!(await one("SELECT 1 AS x FROM hr_opened WHERE user_id=$1 AND contact_id=$2", [u.id, c.id])) && u.role !== "admin") {
    if (!(await one("SELECT 1 AS x FROM entitlements WHERE user_id=$1 AND kind='hr_search'", [u.id]))) return NextResponse.json({ error: "اشترِ باقة البحث أولاً" }, { status: 403 });
    const e = await one("SELECT id FROM entitlements WHERE user_id=$1 AND kind='hr_open' AND qty>0 ORDER BY id LIMIT 1", [u.id]);
    if (!e) return NextResponse.json({ error: "لا رصيد لفتح البريد. اشترِ حزمة فتح البريد." }, { status: 402 });
    await q("UPDATE entitlements SET qty=qty-1 WHERE id=$1", [e.id]);
    await q("INSERT INTO hr_opened(user_id,contact_id) VALUES($1,$2) ON CONFLICT DO NOTHING", [u.id, c.id]);
  }
  return NextResponse.json({ email: c.email, phone: c.phone, credits: await credits() });
}
