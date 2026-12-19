import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { cookies, headers } from "next/headers";
import { q, one } from "@/lib/db";
import { checkPassword, createUser, endSession, hashPassword, sign, startSession, verify } from "@/lib/auth";
import { mailEnabled, sendMail } from "@/lib/mail";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const hits = new Map();
const bad = (m, s = 400) => NextResponse.json({ error: m }, { status: s });
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(req, { params }) {
  const ip = headers().get("x-forwarded-for")?.split(",")[0] || "x";
  const now = Date.now(), recent = (hits.get(ip) || []).filter((t) => now - t < 60000);
  if (recent.length >= 12) return bad("محاولات كثيرة، حاول بعد قليل", 429);
  hits.set(ip, [...recent, now]);
  const b = await req.json().catch(() => ({}));
  const email = String(b.email || "").trim().toLowerCase();
  const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;

  switch (params.action) {
    case "register": {
      if (b.company) return NextResponse.json({ ok: true });
      if (!EMAIL.test(email)) return bad("بريد إلكتروني غير صالح");
      if (String(b.password || "").length < 8) return bad("كلمة المرور 8 أحرف على الأقل");
      if (String(b.name || "").trim().length < 2) return bad("الرجاء إدخال الاسم");
      if (await one("SELECT 1 FROM users WHERE email=$1", [email])) return bad("هذا البريد مسجّل بالفعل، سجّل الدخول");
      const role = b.type === "employer" ? "employer" : "candidate";
      const needCode = await mailEnabled();
      const code = needCode ? String(crypto.randomInt(100000, 999999)) : "";
      const ref = cookies().get("cvw_ref")?.value || "";
      const defs = await q("SELECT id,label,required FROM fields WHERE scope=$1 AND active", [role]); const meta = {};
      for (const f of defs) { const v = String(b.meta?.[f.id] ?? "").trim().slice(0, 500); if (f.required && !v) return bad(`الحقل مطلوب: ${f.label}`); if (v) meta[f.id] = v; }
      const u = await createUser({ email, name: b.name.trim(), phone: String(b.phone || ""), role, password: b.password, sector: String(b.sector || ""), org: String(b.org || ""), active: !needCode, code, referredBy: /^[A-Z0-9]{6,10}$/.test(ref) ? ref : "" });
      await q("UPDATE users SET meta=$2 WHERE id=$1", [u.id, JSON.stringify(meta)]);
      if (needCode) { await sendMail({ to: email, subject: "رمز تفعيل حسابك", html: `<p>رمز التفعيل: <b style="font-size:1.4em">${code}</b></p>` }); return NextResponse.json({ ok: true, activate: true }); }
      await startSession(u.id);
      return NextResponse.json({ ok: true });
    }
    case "activate": {
      const u = await one("SELECT id,code FROM users WHERE email=$1 AND active=FALSE", [email]);
      if (!u || !u.code || u.code !== String(b.code || "").trim()) return bad("رمز التفعيل غير صحيح");
      await q("UPDATE users SET active=TRUE, code='' WHERE id=$1", [u.id]);
      await startSession(u.id);
      return NextResponse.json({ ok: true });
    }
    case "login": {
      const u = await one("SELECT * FROM users WHERE email=$1", [email]);
      const ua = (headers().get("user-agent") || "").slice(0, 200);
      if (!u || !checkPassword(String(b.password || ""), u.pw_hash)) { await q("INSERT INTO logins(email,ok,role,ip,ua) VALUES($1,FALSE,$2,$3,$4)", [email.slice(0, 120), u?.role || "", ip.slice(0, 60), ua]); return bad("بيانات الدخول غير صحيحة", 401); }
      if (!u.active) return NextResponse.json({ error: "الحساب غير مفعّل. أدخل رمز التفعيل المرسل إلى بريدك.", activate: true }, { status: 403 });
      await startSession(u.id);
      await q("UPDATE users SET last_login=now() WHERE id=$1", [u.id]); await q("INSERT INTO logins(email,ok,role,ip,ua) VALUES($1,TRUE,$2,$3,$4)", [email.slice(0, 120), u.role, ip.slice(0, 60), ua]);
      return NextResponse.json({ ok: true, role: u.role });
    }
    case "logout": endSession(); return NextResponse.json({ ok: true });
    case "forgot": {
      const u = await one("SELECT id,pw_hash FROM users WHERE email=$1", [email]);
      if (u) {
        const token = await sign({ rp: u.id, h: (u.pw_hash || "").slice(-8) }, 3600);
        const link = `${origin}/reset?token=${encodeURIComponent(token)}`;
        const sent = await sendMail({ to: email, subject: "إعادة تعيين كلمة المرور", html: `<p>اضغط الرابط لتعيين كلمة مرور جديدة (صالح ساعة):</p><p><a href="${link}">${link}</a></p>` });
        if (!sent) console.log("RESET_LINK (no mail provider)", email, link);
      }
      return NextResponse.json({ ok: true });
    }
    case "reset": {
      const p = await verify(b.token);
      if (!p?.rp) return bad("الرابط غير صالح أو منتهٍ");
      if (String(b.password || "").length < 8) return bad("كلمة المرور 8 أحرف على الأقل");
      const u = await one("SELECT id,pw_hash FROM users WHERE id=$1", [p.rp]);
      if (!u || (u.pw_hash || "").slice(-8) !== p.h) return bad("الرابط غير صالح أو مستعمل");
      await q("UPDATE users SET pw_hash=$2, active=TRUE, code='' WHERE id=$1", [u.id, hashPassword(b.password)]);
      await startSession(u.id);
      return NextResponse.json({ ok: true });
    }
    case "setup-admin": { // first-run only: creates the first administrator
      if (await one("SELECT 1 FROM users WHERE role='admin'")) return bad("تم إعداد المدير مسبقاً", 403);
      if (!EMAIL.test(email) || String(b.password || "").length < 8) return bad("أدخل بريداً صالحاً وكلمة مرور من 8 أحرف على الأقل");
      if (process.env.ADMIN_EMAIL && process.env.ADMIN_EMAIL.toLowerCase() !== email) return bad("هذا البريد غير مصرّح له", 403);
      const existing = await one("SELECT id FROM users WHERE email=$1", [email]);
      let id;
      if (existing) { await q("UPDATE users SET role='admin', pw_hash=$2, active=TRUE WHERE id=$1", [existing.id, hashPassword(b.password)]); id = existing.id; }
      else id = (await createUser({ email, name: b.name || "Admin", role: "admin", password: b.password })).id;
      await startSession(id);
      return NextResponse.json({ ok: true });
    }
    case "profile": {
      const { currentUser } = await import("@/lib/auth");
      const u = await currentUser(); if (!u) return bad("غير مسجّل", 401);
      await q("UPDATE users SET name=$2, phone=$3, sector=$4, org=$5 WHERE id=$1", [u.id, String(b.name || u.name).slice(0, 100), String(b.phone || "").slice(0, 30), String(b.sector || "").slice(0, 80), String(b.org || "").slice(0, 100)]);
      if (b.password) { if (String(b.password).length < 8) return bad("كلمة المرور 8 أحرف على الأقل"); await q("UPDATE users SET pw_hash=$2 WHERE id=$1", [u.id, hashPassword(b.password)]); }
      return NextResponse.json({ ok: true });
    }
    default: return bad("غير معروف", 404);
  }
}
