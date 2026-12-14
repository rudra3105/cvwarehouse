import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { q, one } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { sendMail } from "@/lib/mail";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const { email } = await req.json().catch(() => ({}));
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email || "")) return NextResponse.json({ error: "بريد غير صالح" }, { status: 400 });
  const have = await one("SELECT data FROM leads WHERE kind='coupon' AND email=$1", [email.toLowerCase()]);
  if (have) return NextResponse.json({ code: have.data.code, again: true });
  const pct = Number(await getSetting("coupon_percent", "10"));
  const code = "WELCOME" + crypto.randomBytes(3).toString("hex").toUpperCase();
  await q("INSERT INTO coupons(code,percent,max_uses) VALUES($1,$2,1)", [code, pct]);
  await q("INSERT INTO leads(kind,email,data) VALUES('coupon',$1,$2)", [email.toLowerCase(), JSON.stringify({ code, pct })]);
  await sendMail({ to: email, subject: `رمز خصم ${pct}%`, html: `<p>رمز الخصم الخاص بك: <b>${code}</b> (استخدام واحد).</p>` });
  return NextResponse.json({ code, pct });
}
