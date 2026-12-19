"use client";
import { useState } from "react";
import { plans, services } from "@/lib/content";
const MAP = { resume: "human-ats-resume-writing-service", linkedin: "linkedin-authority-builder-personal-branding" };
export default function LeadForm({ plan = "", topic = "" }) {
  topic = MAP[topic] || topic;
  const [state, setState] = useState({ s: "idle", m: "" });
  async function submit(e) {
    e.preventDefault();
    setState({ s: "loading", m: "" });
    const form = e.currentTarget; const fd = new FormData(form);
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(fd)) });
      const j = await res.json();
      if (!res.ok) throw new Error(j.error || "حدث خطأ");
      setState({ s: "ok", m: "وصلنا طلبك! سيتواصل معك أحد المستشارين قريباً." });
      form.reset();
    } catch (err) {
      setState({ s: "err", m: err.message || "تعذّر الإرسال، حاول مرة أخرى." });
    }
  }
  return (
    <form className="form" onSubmit={submit} noValidate={false}>
      <div className="row">
        <label>الاسم الكامل<input name="name" required minLength={2} autoComplete="name" /></label>
        <label>البريد الإلكتروني<input name="email" type="email" required autoComplete="email" dir="ltr" /></label>
      </div>
      <div className="row">
        <label>رقم الواتساب<input name="phone" type="tel" required dir="ltr" placeholder="+971 50 000 0000" autoComplete="tel" /></label>
        <label>الخدمة المطلوبة
          <select name="service" defaultValue={plan || topic || "cv-distribution-service"}>
            <optgroup label="الباقات">{plans.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</optgroup>
            <optgroup label="الخدمات">{services.filter((s) => s.group === "seeker").map((s) => <option key={s.slug} value={s.slug}>{s.title}</option>)}</optgroup>
            <option value="affiliate">برنامج العمولة 25%</option>
            <option value="other">أخرى</option>
          </select>
        </label>
      </div>
      <label>الدولة المستهدفة
        <select name="country" defaultValue="uae">
          <option value="uae">الإمارات</option><option value="ksa">السعودية</option><option value="qatar">قطر</option><option value="other">أخرى</option>
        </select>
      </label>
      <label>رسالتك (اختياري)<textarea name="message" rows={4} maxLength={1500} /></label>
      <input className="hp" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <button className="btn clay" disabled={state.s === "loading"}>{state.s === "loading" ? "جارٍ الإرسال…" : "أرسل الطلب"}</button>
      {state.m && <div className={"msg " + (state.s === "ok" ? "ok" : "err")} role="status">{state.m}</div>}
    </form>
  );
}
