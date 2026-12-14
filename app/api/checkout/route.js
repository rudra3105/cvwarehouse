import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { currentUser } from "@/lib/auth";
import { createOrder, getProduct, orderToken } from "@/lib/orders";
import { providers, startPayment } from "@/lib/pay";
import { saveFile } from "@/lib/files";
import { q } from "@/lib/db";
import { notifyAdmin } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hits = new Map();

export async function POST(req) {
  const ip = headers().get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 8) return NextResponse.json({ error: "محاولات كثيرة، حاول بعد قليل" }, { status: 429 });
  hits.set(ip, [...recent, now]);
  try {
    const fd = await req.formData();
    const f = Object.fromEntries([...fd.entries()].filter(([, v]) => typeof v === "string"));
    if (f.company) return NextResponse.json({ ok: true });
    const product = await getProduct(f.sku);
    if (!product || !product.active) return NextResponse.json({ error: "المنتج غير متاح" }, { status: 404 });
    const user = await currentUser();
    const email = (user?.email || f.email || "").trim();
    const name = (user?.name || f.name || "").trim();
    const phone = (f.phone || user?.phone || "").trim();
    if (name.length < 2) return NextResponse.json({ error: "الرجاء إدخال الاسم" }, { status: 400 });
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "بريد إلكتروني غير صالح" }, { status: 400 });
    if (!/^[+\d][\d\s()-]{6,}$/.test(phone)) return NextResponse.json({ error: "رقم هاتف غير صالح" }, { status: 400 });
    const cv = fd.get("cv");
    if (product.intake === "cv" && !(cv && cv.size)) return NextResponse.json({ error: "أرفق سيرتك الذاتية" }, { status: 400 });

    const intake = {};
    for (const k of ["location", "industry", "experience", "target", "titles", "countries", "level", "salary", "skip", "brief", "job_id"]) if (f[k]) intake[k] = String(f[k]).slice(0, 1500);
    const ref = cookies().get("cvw_ref")?.value || "";
    const order = await createOrder({ user, email, name, phone, product, coupon: f.coupon, refCode: /^[A-Z0-9]{6,10}$/.test(ref) ? ref : "", intake });
    if (cv && cv.size) { const id = await saveFile(cv, { owner: user?.id || null, order: order.id, kind: "cv" }); await q("UPDATE orders SET intake = intake || $2::jsonb WHERE id=$1", [order.id, JSON.stringify({ cv_file: id })]); }

    const avail = await providers();
    const want = avail.find((p) => p.id === f.provider) || avail[0];
    if (!want) return NextResponse.json({ error: "لا توجد وسيلة دفع مفعّلة بعد. تواصل معنا." }, { status: 503 });
    const host = headers().get("host");
    const origin = process.env.NEXT_PUBLIC_SITE_URL && !/localhost/.test(host) ? process.env.NEXT_PUBLIC_SITE_URL : `${host.startsWith("localhost") ? "http" : "https"}://${host}`;
    const token = await orderToken(order.id);
    await q("UPDATE orders SET provider=$2 WHERE id=$1", [order.id, want.id]);
    const r = await startPayment(want.id, order, origin, token);
    if (r.ref) await q("UPDATE orders SET provider_ref=$2 WHERE id=$1", [order.id, r.ref]);
    if (want.id === "manual") await notifyAdmin(`طلب جديد بانتظار الدفع #${order.id}`, `<p>${order.title} — ${email} — ${order.amount_aed} AED</p>`);
    return NextResponse.json({ ok: true, url: r.url, order: order.id });
  } catch (e) {
    console.error("checkout", e);
    return NextResponse.json({ error: e.message || "تعذّر إتمام الطلب" }, { status: 400 });
  }
}
