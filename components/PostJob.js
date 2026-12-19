"use client";
import { useState } from "react";
import Link from "next/link";
import { jobTypes } from "@/lib/jobs";
export default function PostJob({ user, cats = [], cities = [] }) {
  const [m, setM] = useState(null); const [done, setDone] = useState(null);
  if (!user || !["employer", "admin"].includes(user.role)) return (
    <div className="form"><h2>سجّل كصاحب عمل أولاً</h2><p className="note">الإعلان القياسي مجاني ويظهر 15 يوماً بعد الموافقة. يتطلب حساب صاحب عمل.</p><Link className="btn clay" href="/register?type=employer">إنشاء حساب صاحب عمل</Link><Link className="btn ghost" href="/sign-in?next=/post-job-free">لدي حساب</Link>{user && <p className="note">حسابك الحالي مسجّل كباحث عن عمل.</p>}</div>);
  if (done) return <div className="form"><div className="msg ok">{done.status === "live" ? "نُشر إعلانك الآن." : "استلمنا إعلانك وسيُنشر بعد المراجعة."}</div><div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}><Link className="btn" href="/account/jobs">وظائفي</Link><Link className="btn clay" href={`/checkout/featured-job?job=${done.id}`}>اجعله مميّزاً (مدفوع)</Link></div></div>;
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); setM(null); const d = Object.fromEntries(new FormData(e.currentTarget)); const r = await fetch("/api/jobs/post", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }); const j = await r.json(); r.ok ? setDone(j) : setM(j.error); }}>
      <label>المسمى الوظيفي<input name="title" required /></label>
      <label>وصف الوظيفة<textarea name="descr" rows={7} required maxLength={5000} /></label>
      <div className="row"><label>اسم الشركة<input name="company" defaultValue={user.org || ""} required /></label><label>القطاع<select name="sector">{cats.map((s) => <option key={s}>{s}</option>)}</select></label></div>
      <div className="row"><label>نوع الوظيفة<select name="type">{jobTypes.map((s) => <option key={s}>{s}</option>)}</select></label><label>المدينة<input name="city" list="pj-cities" required /><datalist id="pj-cities">{cities.map((c) => <option key={c} value={c} />)}</datalist></label></div>
      <div className="row"><label>الإمارة / المنطقة<input name="state" /></label><label>آخر موعد للتقديم<input name="deadline" type="date" dir="ltr" /></label></div>
      <div className="row"><label>الراتب (اختياري)<input name="salary" dir="ltr" /></label>
        <label>العملة والفترة<span className="row" style={{ gap: ".5rem" }}><select name="currency">{["AED", "SAR", "QAR", "OMR", "KWD", "BHD", "USD"].map((c) => <option key={c}>{c}</option>)}</select><select name="period"><option value="شهرياً">شهرياً</option><option value="سنوياً">سنوياً</option><option value="بالساعة">بالساعة</option></select></span></label></div>
      <label>المهارات (بفواصل)<input name="skills" /></label>
      <label>طريقة التقديم<select name="apply_mode"><option value="internal">داخل المنصة</option><option value="email">بالبريد (يصلك تنبيه)</option><option value="url">رابط خارجي</option></select></label>
      <label>البريد أو الرابط (للبريد/الرابط الخارجي)<input name="apply_target" dir="ltr" /></label>
      <label>أسئلة للمتقدمين (سؤال في كل سطر، حتى 8)<textarea name="questions" rows={3} /></label>
      <button className="btn clay">انشر الإعلان</button>{m && <div className="msg err">{m}</div>}
    </form>
  );
}
