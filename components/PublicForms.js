"use client";
import { useState } from "react";
const post = async (url, body) => { const r = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.error || "تعذّر الإرسال"); return j; };
export function NewsletterForm() {
  const [m, setM] = useState(""); const [ok, setOk] = useState(false);
  return (<form className="nl" onSubmit={async (e) => { e.preventDefault(); const f = e.currentTarget; const d = Object.fromEntries(new FormData(f)); try { await post("/api/subscribe", d); setOk(true); setM("تم الاشتراك. شكراً لك!"); f.reset(); } catch (x) { setOk(false); setM(x.message); } }}>
    <b>النشرة البريدية</b><div><input type="email" name="email" required placeholder="بريدك الإلكتروني" dir="ltr" aria-label="البريد الإلكتروني" /><input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button>اشترك</button></div>{m && <small style={{ color: ok ? "#8de2b4" : "#ffb4ab" }}>{m}</small>}</form>);
}
export function JobAlertForm({ cats = [], defaults = {} }) {
  const [m, setM] = useState(""); const [ok, setOk] = useState(false);
  return (<form className="form" onSubmit={async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); try { await post("/api/alerts", d); setOk(true); setM("فعّلنا التنبيه: سنراسلك عند نشر وظيفة مطابقة."); } catch (x) { setOk(false); setM(x.message); } }}>
    <h3>نبّهني عند نشر وظائف جديدة</h3><label>البريد الإلكتروني<input type="email" name="email" required dir="ltr" /></label>
    <label>كلمة مفتاحية (اختياري)<input name="keyword" defaultValue={defaults.text || ""} /></label>
    <label>القطاع<select name="category" defaultValue={defaults.sector || ""}><option value="">الكل</option>{cats.map((c) => <option key={c}>{c}</option>)}</select></label>
    <label>المدينة (اختياري)<input name="city" defaultValue={defaults.city || ""} /></label>
    <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="btn clay sm">فعّل التنبيه</button>{m && <div className={"msg " + (ok ? "ok" : "err")}>{m}</div>}</form>);
}
export function ReviewForm({ company }) {
  const [m, setM] = useState(""); const [ok, setOk] = useState(false); const [r, setR] = useState(5);
  if (ok) return <div className="msg ok" style={{ padding: ".85rem 1rem" }}>{m}</div>;
  return (<form className="form" onSubmit={async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); try { await post("/api/reviews", { ...d, company, rating: r }); setOk(true); setM("شكراً! سيظهر تقييمك بعد المراجعة."); } catch (x) { setM(x.message); } }}>
    <h3>قيّم هذه الشركة</h3><div className="stars" role="radiogroup" aria-label="التقييم">{[1, 2, 3, 4, 5].map((n) => <button type="button" key={n} aria-label={`${n} نجوم`} aria-pressed={r >= n} className={r >= n ? "on" : ""} onClick={() => setR(n)}>★</button>)}</div>
    <label>عنوان التقييم<input name="title" maxLength={150} /></label><label>تجربتك<textarea name="body" rows={4} required minLength={10} maxLength={1500} /></label><label>اسمك (اختياري)<input name="author" maxLength={80} /></label>
    <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" /><button className="btn sm">إرسال التقييم</button>{m && <div className="msg err">{m}</div>}</form>);
}
export function PrivacyBits() {
  const [m, setM] = useState("");
  return (<div className="doc" style={{ marginTop: "2rem" }}><h2 className="h2" style={{ fontSize: "1.2rem" }}>بياناتي وخصوصيتي</h2><p className="note">يمكنك تنزيل نسخة من بياناتك أو حذف حسابك وبياناتك الشخصية نهائياً.</p>
    <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}><a className="btn sm ghost" href="/api/account">تنزيل بياناتي (JSON)</a><button className="btn sm ghost" onClick={async () => { if (!confirm("سيُحذف حسابك وبياناتك الشخصية نهائياً ولا يمكن التراجع. متابعة؟")) return; const r = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "delete" }) }); if (r.ok) window.location.href = "/"; else setM((await r.json()).error || "تعذّر الحذف"); }}>حذف حسابي</button></div>{m && <p className="note">{m}</p>}</div>);
}
