import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { notifyAdmin } from "@/lib/mail";
export const dynamic = "force-dynamic";
const hits = new Map();
export async function POST(req) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x"; const now = Date.now(), r = (hits.get(ip) || []).filter((t) => now - t < 3600000);
  if (r.length >= 5) return NextResponse.json({ error: "محاولات كثيرة، حاول لاحقاً" }, { status: 429 }); hits.set(ip, [...r, now]);
  const b = await req.json().catch(() => ({})); const s = (v, n) => String(v || "").trim().slice(0, n);
  if (b.website) return NextResponse.json({ ok: true });
  if (!s(b.company, 120) || s(b.body, 1500).length < 10) return NextResponse.json({ error: "اكتب تقييماً من 10 أحرف على الأقل" }, { status: 400 });
  await q("INSERT INTO reviews(company,rating,title,body,author) VALUES($1,$2,$3,$4,$5)", [s(b.company, 120), Math.min(5, Math.max(1, Number(b.rating) || 5)), s(b.title, 150), s(b.body, 1500), s(b.author, 80) || "زائر"]);
  await notifyAdmin("تقييم شركة جديد بانتظار المراجعة", `<p>${s(b.company, 120)}</p>`);
  return NextResponse.json({ ok: true });
}
