"use client";
import { useState } from "react";
import Link from "next/link";

const NAMES = { google: "Google", facebook: "Facebook", linkedin: "LinkedIn", x: "X" };
async function call(action, body) {
  const r = await fetch(`/api/auth/${action}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const j = await r.json().catch(() => ({})); if (!r.ok) { const e = new Error(j.error || "حدث خطأ"); e.activate = j.activate; throw e; } return j;
}
function Social({ providers }) {
  if (!providers?.length) return null;
  return <div className="social">{providers.map((p) => <a key={p} className="btn ghost" href={`/api/auth/oauth/${p}`}>المتابعة عبر {NAMES[p]}</a>)}<p className="note" style={{ textAlign: "center" }}>أو بالبريد الإلكتروني</p></div>;
}
function Activate({ email, next }) {
  const [code, setCode] = useState(""); const [m, setM] = useState("");
  return (
    <form className="form" style={{ maxWidth: 480, margin: "0 auto" }} onSubmit={async (e) => { e.preventDefault(); try { await call("activate", { email, code }); window.location.href = next || "/account"; } catch (x) { setM(x.message); } }}>
      <h2>أدخل رمز التفعيل</h2><p className="note">أرسلنا رمزاً من 6 أرقام إلى {email}.</p>
      <label>الرمز<input value={code} onChange={(e) => setCode(e.target.value)} dir="ltr" inputMode="numeric" required /></label>
      <button className="btn clay">تفعيل</button>{m && <div className="msg err">{m}</div>}
    </form>
  );
}

export function SignIn({ next, providers = [], error }) {
  const [v, setV] = useState({ email: "", password: "" }); const [m, setM] = useState(error ? "تعذّر الدخول عبر الحساب الاجتماعي" : ""); const [act, setAct] = useState(false);
  if (act) return <Activate email={v.email} next={next} />;
  return (
    <form className="form" style={{ maxWidth: 480, margin: "0 auto" }} onSubmit={async (e) => { e.preventDefault(); setM(""); try { const j = await call("login", v); window.location.href = next?.startsWith("/") ? next : j.role === "admin" ? "/admin" : "/account"; } catch (x) { x.activate ? setAct(true) : setM(x.message); } }}>
      <h2>تسجيل الدخول</h2>
      <Social providers={providers} />
      <label>البريد الإلكتروني<input type="email" dir="ltr" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} autoComplete="email" /></label>
      <label>كلمة المرور<input type="password" dir="ltr" required value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} autoComplete="current-password" /></label>
      <button className="btn clay">دخول</button>
      {m && <div className="msg err" role="status">{m}</div>}
      <p style={{ textAlign: "center" }}><Link href="/forgot" style={{ color: "var(--blue)" }}>نسيت كلمة المرور؟</Link> · <Link href="/register" style={{ color: "var(--blue)", fontWeight: 700 }}>إنشاء حساب</Link></p>
    </form>
  );
}

function Extra({ f }) {
  const n = "f_" + f.id, opts = String(f.options || "").split("\n").map((x) => x.trim()).filter(Boolean);
  const inp = f.kind === "textarea" ? <textarea name={n} required={f.required} rows={3} /> : f.kind === "select" ? <select name={n} required={f.required}><option value="">—</option>{opts.map((o) => <option key={o}>{o}</option>)}</select> : <input name={n} required={f.required} type={["number", "date", "url"].includes(f.kind) ? f.kind : "text"} dir={["number", "date", "url"].includes(f.kind) ? "ltr" : undefined} />;
  return <label>{f.label}{f.required ? " *" : ""}{inp}</label>;
}
export function Register({ type, providers = [], cats = [], fields = [] }) {
  const [t, setT] = useState(type === "employer" ? "employer" : "candidate");
  const [m, setM] = useState(""); const [busy, setBusy] = useState(false); const [act, setAct] = useState("");
  if (act) return <Activate email={act} />;
  return (
    <form className="form" style={{ maxWidth: 640, margin: "0 auto" }} onSubmit={async (e) => {
      e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); setM("");
      if (!d.terms) return setM("يجب الموافقة على الشروط والخصوصية");
      if (d.password !== d.password2) return setM("كلمتا المرور غير متطابقتين");
      setBusy(true);
      try { const meta = {}; for (const [k, v] of Object.entries(d)) if (k.startsWith("f_")) meta[k.slice(2)] = v; const j = await call("register", { ...d, name: `${d.first} ${d.last}`, type: t, meta }); if (j.activate) setAct(d.email); else window.location.href = "/account"; } catch (x) { setM(x.message); } finally { setBusy(false); }
    }}>
      <h2>إنشاء حساب</h2>
      {type === "affiliate" && <p className="note">سجّل حساباً لتحصل على رابط الإحالة (عمولة 25%) في لوحتك.</p>}
      <Social providers={providers} />
      <div className="seg" role="tablist">{[["candidate", "باحث عن عمل"], ["employer", "صاحب عمل"]].map(([k, l]) => <button key={k} type="button" aria-pressed={t === k} onClick={() => setT(k)}>{l}</button>)}</div>
      <div className="row"><label>الاسم الأول<input name="first" required /></label><label>اسم العائلة<input name="last" required /></label></div>
      <div className="row"><label>البريد الإلكتروني<input name="email" type="email" required dir="ltr" /></label><label>الهاتف<input name="phone" type="tel" dir="ltr" required /></label></div>
      <div className="row"><label>كلمة المرور (8+ أحرف)<input name="password" type="password" required minLength={8} dir="ltr" autoComplete="new-password" /></label><label>تأكيد كلمة المرور<input name="password2" type="password" required dir="ltr" autoComplete="new-password" /></label></div>
      <div className="row"><label>القطاع<select name="sector">{cats.map((s) => <option key={s}>{s}</option>)}</select></label>{t === "employer" && <label>اسم المنظمة<input name="org" required /></label>}</div>
      {fields.filter((f) => f.scope === t).length > 0 && <div className="row">{fields.filter((f) => f.scope === t).map((f) => <Extra key={f.id + t} f={f} />)}</div>}
      <label className="chk"><input type="checkbox" name="terms" /><span>أوافق على <Link href="/terms" style={{ color: "var(--blue)" }}>الشروط</Link> و<Link href="/privacy" style={{ color: "var(--blue)" }}>سياسة الخصوصية</Link></span></label>
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn clay" disabled={busy}>{busy ? "…" : "أنشئ الحساب"}</button>
      {m && <div className="msg err" role="status">{m}</div>}
      <p style={{ textAlign: "center" }}>لديك حساب؟ <Link href="/sign-in" style={{ color: "var(--blue)", fontWeight: 700 }}>سجّل الدخول</Link></p>
    </form>
  );
}

export function Forgot() {
  const [e, setE] = useState(""); const [m, setM] = useState("");
  return (
    <form className="form" style={{ maxWidth: 480, margin: "0 auto" }} onSubmit={async (ev) => { ev.preventDefault(); try { await call("forgot", { email: e }); setM("إن كان البريد مسجّلاً فقد أرسلنا رابط إعادة التعيين."); } catch (x) { setM(x.message); } }}>
      <h2>استعادة كلمة المرور</h2>
      <label>البريد الإلكتروني<input type="email" dir="ltr" required value={e} onChange={(x) => setE(x.target.value)} /></label>
      <button className="btn clay">أرسل الرابط</button>{m && <div className="msg ok">{m}</div>}
    </form>
  );
}
export function Reset({ token }) {
  const [p, setP] = useState(""); const [m, setM] = useState("");
  return (
    <form className="form" style={{ maxWidth: 480, margin: "0 auto" }} onSubmit={async (ev) => { ev.preventDefault(); try { await call("reset", { token, password: p }); window.location.href = "/account"; } catch (x) { setM(x.message); } }}>
      <h2>كلمة مرور جديدة</h2>
      <label>كلمة المرور (8+ أحرف)<input type="password" dir="ltr" required minLength={8} value={p} onChange={(x) => setP(x.target.value)} /></label>
      <button className="btn clay">حفظ</button>{m && <div className="msg err">{m}</div>}
    </form>
  );
}
export function AdminLogin({ setup }) {
  const [v, setV] = useState({ name: "", email: "", password: "" }); const [m, setM] = useState("");
  return (
    <form className="form" style={{ maxWidth: 440, margin: "0 auto" }} onSubmit={async (e) => { e.preventDefault(); try { await call(setup ? "setup-admin" : "login", v); window.location.href = "/admin"; } catch (x) { setM(x.message); } }}>
      <h2>{setup ? "إعداد المدير الأول" : "دخول المدير"}</h2>
      {setup && <p className="note">لا يوجد مدير بعد. أنشئ حساب المدير الأول الآن؛ هذه الصفحة تُغلق بعد ذلك تلقائياً.</p>}
      {setup && <label>الاسم<input value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></label>}
      <label>البريد الإلكتروني<input type="email" dir="ltr" required value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></label>
      <label>كلمة المرور{setup ? " (8+ أحرف)" : ""}<input type="password" dir="ltr" required minLength={setup ? 8 : 1} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /></label>
      <button className="btn clay">{setup ? "إنشاء المدير" : "دخول"}</button>{m && <div className="msg err">{m}</div>}
    </form>
  );
}
