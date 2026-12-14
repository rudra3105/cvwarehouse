"use client";
import { useState } from "react";
import { useCurrency } from "./Currency";

export default function CheckoutForm({ product, providers, user, jobId }) {
  const { code, fmt } = useCurrency();
  const [st, setSt] = useState({ s: "idle", m: "" });
  const [coupon, setCoupon] = useState(""); const [cp, setCp] = useState(null);
  const [prov, setProv] = useState(providers[0]?.id || "");
  const net = product.price - (cp?.discount || 0);
  async function check() {
    if (!coupon) return setCp(null);
    const r = await fetch(`/api/coupon?code=${encodeURIComponent(coupon)}&amount=${product.price}`); setCp(await r.json());
  }
  async function submit(e) {
    e.preventDefault(); setSt({ s: "loading", m: "" });
    const fd = new FormData(e.currentTarget); fd.set("sku", product.sku); fd.set("provider", prov); if (jobId) fd.set("job_id", jobId);
    try {
      const r = await fetch("/api/checkout", { method: "POST", body: fd }); const j = await r.json();
      if (!r.ok) throw new Error(j.error || "حدث خطأ");
      window.location.href = j.url;
    } catch (err) { setSt({ s: "err", m: err.message }); }
  }
  return (
    <form className="form" onSubmit={submit}>
      <div className="co-sum"><div><b>{product.name}</b>{product.descr && <p className="note">{product.descr}</p>}</div>
        <div className="co-p" dir="ltr"><b className="num">{fmt(net)}</b> {code}{cp?.discount ? <small> (خصم {cp.percent}%)</small> : null}</div></div>
      <div className="row">
        <label>الاسم الكامل<input name="name" required minLength={2} defaultValue={user?.name || ""} /></label>
        <label>البريد الإلكتروني<input name="email" type="email" required dir="ltr" defaultValue={user?.email || ""} readOnly={!!user} /></label>
      </div>
      <label>الهاتف / واتساب<input name="phone" type="tel" required dir="ltr" defaultValue={user?.phone || ""} placeholder="+971 50 000 0000" /></label>
      {product.intake === "cv" && (<>
        <div className="row"><label>الموقع الحالي<input name="location" /></label><label>القطاع<input name="industry" /></label></div>
        <label>سيرتك الذاتية (PDF أو DOC أو DOCX، حتى 4 ميغابايت)<input name="cv" type="file" accept=".pdf,.doc,.docx" required /></label>
        <label>الوظيفة والسوق المستهدفان<input name="target" /></label>
      </>)}
      {product.intake === "brief" && <label>اكتب تفاصيل طلبك (الهدف، السوق، رابط ملفك إن وُجد)<textarea name="brief" rows={4} /></label>}
      {product.intake === "campaign" && (<>
        <label>المسميات الوظيفية المستهدفة<input name="titles" required /></label>
        <div className="row"><label>الدول / المدن<input name="countries" required /></label><label>المستوى<select name="level"><option>مبتدئ</option><option>متوسط</option><option>أول</option><option>إدارة</option><option>تنفيذي</option></select></label></div>
        <div className="row"><label>الراتب المتوقع<input name="salary" /></label><label>سنوات الخبرة<input name="experience" dir="ltr" /></label></div>
        <label>سيرتك الذاتية (اختياري الآن)<input name="cv" type="file" accept=".pdf,.doc,.docx" /></label>
        <label>شركات أو قطاعات تستثنيها<input name="skip" /></label>
      </>)}
      <div className="coupon"><label>رمز الخصم<input value={coupon} onChange={(e) => setCoupon(e.target.value.toUpperCase())} name="coupon" dir="ltr" onBlur={check} /></label><button type="button" className="btn ghost sm" onClick={check}>تطبيق</button></div>
      {cp?.error && <div className="msg err" style={{ padding: ".6rem 1rem" }}>{cp.error}</div>}
      {cp?.discount > 0 && <div className="msg ok" style={{ padding: ".6rem 1rem" }}>تم تطبيق الخصم</div>}
      {providers.length > 1 && <label>وسيلة الدفع<select value={prov} onChange={(e) => setProv(e.target.value)}>{providers.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</select></label>}
      {providers.length === 0 && <div className="msg err" style={{ padding: "1rem" }}>لم تُفعَّل وسيلة دفع بعد. تواصل معنا عبر واتساب.</div>}
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn clay" disabled={st.s === "loading" || !providers.length}>{st.s === "loading" ? "جارٍ المعالجة…" : prov === "manual" ? "أرسل الطلب" : "المتابعة إلى الدفع"}</button>
      {st.m && <div className="msg err" role="status">{st.m}</div>}
      <p className="note">يُحتسب الدفع بالدرهم الإماراتي أو العملة التي يحددها المتجر. بالمتابعة توافق على الشروط وسياسة الخصوصية. لا ضمان لمقابلات أو عروض عمل.</p>
    </form>
  );
}
