"use client";
import { useState } from "react";
import Link from "next/link";
export default function ApplyForm({ job, loggedIn }) {
  const [m, setM] = useState(null);
  if (!loggedIn) return <div className="form"><p>سجّل الدخول كمرشح للتقديم على هذه الوظيفة.</p><Link className="btn clay" href={`/sign-in?next=/jobs/${job.id}`}>تسجيل الدخول</Link><Link className="btn ghost" href="/register">إنشاء حساب</Link></div>;
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); setM(null); const fd = new FormData(e.currentTarget); fd.set("job_id", job.id); const r = await fetch("/api/jobs/apply", { method: "POST", body: fd }); const j = await r.json(); setM({ ok: r.ok, t: r.ok ? "تم إرسال طلبك بنجاح" : j.error }); if (r.ok) e.currentTarget.reset(); }}>
      <h3>التقديم على الوظيفة</h3>
      <label>سيرتك الذاتية (PDF أو DOC أو DOCX)<input type="file" name="cv" accept=".pdf,.doc,.docx" required /></label>
      <label>رسالة قصيرة (اختياري)<textarea name="message" rows={3} maxLength={1500} /></label>
      {job.questions.map((q, i) => <label key={i}>{q}<input name={`q${i}`} required /></label>)}
      <button className="btn clay">أرسل الطلب</button>{m && <div className={"msg " + (m.ok ? "ok" : "err")}>{m.t}</div>}
    </form>
  );
}
