"use client";
import { useEffect, useState } from "react";
export function RefCapture() {
  useEffect(() => {
    const r = new URLSearchParams(location.search).get("ref");
    if (r && /^[A-Za-z0-9]{6,10}$/.test(r)) document.cookie = `cvw_ref=${r.toUpperCase()}; path=/; max-age=${60 * 60 * 24 * 30}; samesite=lax`;
  }, []);
  return null;
}
export function CouponPopup() {
  const [open, setOpen] = useState(false); const [pct, setPct] = useState(10); const [email, setEmail] = useState(""); const [res, setRes] = useState(null); const [err, setErr] = useState("");
  useEffect(() => {
    try { if (localStorage.getItem("cvw_coupon_seen")) return; } catch {}
    if (/^\/(admin|checkout|account|sign-in|register)/.test(location.pathname)) return;
    let t;
    fetch("/api/public").then((r) => r.json()).then((j) => { if (!j.popup) return; setPct(j.pct); t = setTimeout(() => setOpen(true), 30000); }).catch(() => {});
    return () => clearTimeout(t);
  }, []);
  const close = () => { setOpen(false); try { localStorage.setItem("cvw_coupon_seen", "1"); } catch {} };
  if (!open) return null;
  return (
    <div className="modal" role="dialog" aria-modal="true" onClick={close}>
      <div className="box" onClick={(e) => e.stopPropagation()}>
        <button className="x" onClick={close} aria-label="إغلاق">×</button>
        {res ? (<><h3>رمز الخصم الخاص بك</h3><p className="code" dir="ltr">{res}</p><p className="note">استخدمه عند إتمام الطلب (مرة واحدة). أرسلناه أيضاً إلى بريدك إن كان البريد مفعّلاً.</p></>) : (
          <form onSubmit={async (e) => { e.preventDefault(); setErr(""); const r = await fetch("/api/coupon/claim", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ email }) }); const j = await r.json(); r.ok ? setRes(j.code) : setErr(j.error); }}>
            <h3>خصم {pct}% على طلبك الأول</h3><p className="note">اترك بريدك لتحصل على رمز الخصم فوراً.</p>
            <input type="email" required dir="ltr" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@email.com" style={{ width: "100%", minHeight: 48, padding: "0 1rem", border: "1px solid var(--line)", borderRadius: 10 }} />
            <button className="btn clay" style={{ width: "100%", marginTop: ".8rem" }}>أرسل لي الرمز</button>{err && <div className="msg err" style={{ marginTop: ".6rem", padding: ".6rem" }}>{err}</div>}
          </form>)}
      </div>
    </div>
  );
}
export function Testimonials() {
  const [t, setT] = useState([]);
  useEffect(() => { fetch("/api/public").then((r) => r.json()).then((j) => setT(j.testimonials || [])).catch(() => {}); }, []);
  if (!t.length) return null;
  return (
    <section className="sec"><div className="wrap"><div className="head"><span className="eyebrow">آراء العملاء</span><h2 className="h2">ماذا يقول عملاؤنا</h2></div>
      <div className="sectors">{t.map((x, i) => <figure className="sct" key={i}><blockquote style={{ margin: 0 }}>{x.body}</blockquote><figcaption className="note" style={{ marginTop: ".6rem" }}>{x.name}{x.role ? `، ${x.role}` : ""}</figcaption></figure>)}</div></div></section>
  );
}
