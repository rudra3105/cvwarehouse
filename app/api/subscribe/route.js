import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { verify } from "@/lib/auth";
export const dynamic = "force-dynamic";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export async function POST(req) {
  const b = await req.json().catch(() => ({})); const email = String(b.email || "").trim().toLowerCase().slice(0, 200);
  if (b.company) return NextResponse.json({ ok: true });
  if (!EMAIL.test(email)) return NextResponse.json({ error: "بريد إلكتروني غير صالح" }, { status: 400 });
  await q("INSERT INTO subscribers(email,name) VALUES($1,$2) ON CONFLICT (email) DO UPDATE SET active=TRUE", [email, String(b.name || "").slice(0, 100)]);
  return NextResponse.json({ ok: true });
}
export async function GET(req) {
  const t = new URL(req.url).searchParams.get("off"); const p = await verify(t);
  if (p?.unsub) await q("UPDATE subscribers SET active=FALSE WHERE email=$1", [p.unsub]);
  return new NextResponse(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><body style="font-family:system-ui;text-align:center;padding:60px;direction:rtl"><h2>${p?.unsub ? "تم إلغاء اشتراكك" : "الرابط غير صالح"}</h2><p><a href="/">العودة إلى الموقع</a></p>`, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
