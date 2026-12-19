import { NextResponse } from "next/server";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req) {
  const b = await req.json().catch(() => ({})); const email = String(b.email || "").trim().toLowerCase().slice(0, 200);
  if (b.company) return NextResponse.json({ ok: true });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "بريد إلكتروني غير صالح" }, { status: 400 });
  const s = (v) => String(v || "").trim().slice(0, 100);
  await q("INSERT INTO job_alerts(email,keyword,category,city) VALUES($1,$2,$3,$4)", [email, s(b.keyword), s(b.category), s(b.city)]);
  return NextResponse.json({ ok: true });
}
export async function GET(req) {
  const e = new URL(req.url).searchParams.get("off");
  if (e) await q("UPDATE job_alerts SET active=FALSE WHERE email=$1", [e.toLowerCase()]);
  return new NextResponse(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:system-ui;text-align:center;padding:60px;direction:rtl"><h2>تم إيقاف تنبيهات الوظائف</h2><p><a href="/find-jobs">العودة إلى الوظائف</a></p>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
