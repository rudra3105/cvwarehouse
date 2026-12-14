import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { notifyAdmin } from "@/lib/mail";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_FILE = 4 * 1024 * 1024; // Vercel serverless request body limit is ~4.5MB
const OK_EXT = /\.(pdf|doc|docx)$/i;
const hits = new Map(); // best-effort per-instance rate limit

export async function POST(req) {
  let b = {}, file = null;
  const ct = req.headers.get("content-type") || "";
  try {
    if (ct.includes("multipart/form-data")) {
      const fd = await req.formData();
      for (const [k, v] of fd.entries()) { if (typeof v === "string") b[k] = v; else if (k === "cv" && v.size) file = v; }
    } else b = await req.json();
  } catch { return NextResponse.json({ error: "طلب غير صالح" }, { status: 400 }); }
  if (b.company) return NextResponse.json({ ok: true }); // honeypot

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < 60_000);
  if (recent.length >= 4) return NextResponse.json({ error: "محاولات كثيرة، حاول بعد قليل" }, { status: 429 });
  hits.set(ip, [...recent, now]);

  const s = (v, n = 200) => String(v ?? "").trim().slice(0, n);
  const lead = {
    kind: s(b.kind, 30) || "lead", name: s(b.name), email: s(b.email), phone: s(b.phone, 30), service: s(b.service, 60),
    country: s(b.country, 30), industry: s(b.industry, 80), experience: s(b.experience, 30), location: s(b.location, 80),
    org: s(b.org, 100), size: s(b.size, 20), score: s(b.score, 20), message: s(b.message, 1500), at: new Date().toISOString(),
  };
  if (lead.name.length < 2) return NextResponse.json({ error: "الرجاء إدخال الاسم" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) return NextResponse.json({ error: "بريد إلكتروني غير صالح" }, { status: 400 });
  if (lead.phone && !/^[+\d][\d\s()-]{6,}$/.test(lead.phone)) return NextResponse.json({ error: "رقم هاتف غير صالح" }, { status: 400 });
  if (["lead", "cv-order"].includes(lead.kind) && !lead.phone) return NextResponse.json({ error: "رقم الهاتف مطلوب" }, { status: 400 });

  let attach = null;
  if (file) {
    if (!OK_EXT.test(file.name)) return NextResponse.json({ error: "الصيغ المقبولة: PDF أو DOC أو DOCX" }, { status: 400 });
    if (file.size > MAX_FILE) return NextResponse.json({ error: "الحد الأقصى لحجم الملف 4 ميغابايت" }, { status: 400 });
    attach = { fileName: file.name.slice(0, 120), fileBase64: Buffer.from(await file.arrayBuffer()).toString("base64") };
  }

  let fileId = null;
  if (file && attach) { const r = await q("INSERT INTO files(name,mime,size,data,kind) VALUES($1,$2,$3,$4,'cv') RETURNING id", [attach.fileName, file.type || "application/octet-stream", file.size, Buffer.from(attach.fileBase64, "base64")]); fileId = r[0].id; }
  await q("INSERT INTO leads(kind,name,email,phone,data) VALUES($1,$2,$3,$4,$5)", [lead.kind, lead.name, lead.email, lead.phone, JSON.stringify({ ...lead, file_id: fileId })]);
  notifyAdmin(`طلب تواصل جديد (${lead.kind})`, `<p>${lead.name} — ${lead.email} — ${lead.phone}</p><p>${lead.message.replace(/</g, "&lt;")}</p>`).catch(() => {});
  const hook = process.env.LEAD_WEBHOOK_URL;
  const summary = `[${lead.kind}] ${lead.name} | ${lead.phone} | ${lead.email} | ${lead.service} | ${lead.country}${attach ? " | ملف: " + attach.fileName : ""}\n${lead.message}`;
  if (hook) {
    try {
      const r = await fetch(hook, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text: summary, ...lead, ...(attach || {}) }) });
      if (!r.ok) throw new Error("hook " + r.status);
    } catch (e) {
      console.error("lead webhook failed (lead is saved in the database)", e);
    }
  } else {
    console.log("NEW_LEAD", JSON.stringify({ ...lead, file: attach?.fileName }));
  }
  return NextResponse.json({ ok: true });
}
