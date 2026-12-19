"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
export default function AutopilotForm({ p, cats = [], types = [], hasCv }) {
  const [m, setM] = useState(null); const [busy, setBusy] = useState(false); const r = useRouter();
  const call = async (fd, okMsg) => { setBusy(true); setM(null); try { const res = await fetch("/api/autopilot", { method: "POST", body: fd }); const j = await res.json(); if (!res.ok) throw new Error(j.error); setM({ ok: true, t: j.warn || (okMsg ? okMsg(j) : "تم الحفظ") }); r.refresh(); } catch (e) { setM({ t: e.message }); } finally { setBusy(false); } };
  const act = (action, okMsg) => { const fd = new FormData(); fd.set("action", action); return call(fd, okMsg); };
  const sel = (n) => (p?.[n] || "").split(/[,،]/).map((x) => x.trim()).filter(Boolean);
  return (<div>
    <div className="doc" style={{ display: "flex", gap: ".7rem", alignItems: "center", flexWrap: "wrap", justifyContent: "space-between" }}>
      <div><b>الحالة: {p?.active ? "يعمل ✅" : "متوقف"}</b><p className="note" style={{ margin: 0 }}>{p?.last_run ? "آخر تشغيل: " + new Date(p.last_run).toLocaleString("en-GB") : "لم يعمل بعد"} — يعمل تلقائياً عند نشر وظيفة مطابقة وكل يوم.</p></div>
      <div style={{ display: "flex", gap: ".5rem", flexWrap: "wrap" }}>
        <button className={"btn sm " + (p?.active ? "ghost" : "clay")} disabled={busy || !p} onClick={() => act("toggle")}>{p?.active ? "إيقاف AutoPilot" : "تشغيل AutoPilot"}</button>
        <button className="btn sm" disabled={busy || !p?.active} onClick={() => act("run", (j) => `تم: قُدِّم على ${j.applied} وظيفة، ${j.manual} تحتاج تقديماً يدوياً`)}>شغّل الآن</button>
      </div></div>
    <form className="form" onSubmit={(e) => { e.preventDefault(); call(new FormData(e.currentTarget)); }}>
      <h3>ما الوظائف التي تريدها؟</h3>
      <label>كلمات مفتاحية (بفواصل — يكفي تطابق واحدة)<input name="keywords" defaultValue={p?.keywords || ""} placeholder="محاسب, مدير مبيعات" /></label>
      <label>كلمات تستبعدها<input name="exclude" defaultValue={p?.exclude || ""} placeholder="تدريب, متطوع" /></label>
      <label>القطاعات (اتركها فارغة للكل)<select multiple size={5} defaultValue={sel("categories")} onChange={(e) => { const h = e.currentTarget.form.elements.catsv; h.value = [...e.currentTarget.selectedOptions].map((o) => o.value).join(","); }}>{cats.map((c) => <option key={c}>{c}</option>)}</select><input type="hidden" name="categories" defaultValue={p?.categories || ""} id="catsv" /></label>
      <div className="row"><label>المدن (بفواصل)<input name="cities" defaultValue={p?.cities || ""} placeholder="دبي, أبوظبي" /></label><label>نوع الوظيفة<input name="types" defaultValue={p?.types || ""} list="aptypes" placeholder="دوام كامل" /><datalist id="aptypes">{types.map((t) => <option key={t} value={t} />)}</datalist></label></div>
      <h3>التقديم</h3>
      <label>سيرتك الذاتية {hasCv ? "(محفوظة — ارفع ملفاً جديداً لاستبدالها)" : "(مطلوبة)"}<input type="file" name="cv" accept=".pdf,.doc,.docx" /></label>
      <label>رسالة التقديم — استخدم {"{job}"} و{"{company}"} و{"{name}"}<textarea name="cover" rows={5} defaultValue={p?.cover || "السادة {company}،\nأتقدّم بطلبي لوظيفة {job} وأرفق سيرتي الذاتية. يسعدني التواصل في أي وقت.\n{name}"} maxLength={1500} /></label>
      <label>جواب الأسئلة الإضافية للوظائف<input name="answer" defaultValue={p?.answer || "راجع سيرتي الذاتية المرفقة"} /></label>
      <div className="row"><label>الحد اليومي للتقديم<input name="daily_limit" type="number" min={1} max={30} defaultValue={p?.daily_limit || 10} dir="ltr" /></label><label className="chk" style={{ alignSelf: "end" }}><input type="checkbox" name="notify" defaultChecked={p ? p.notify : true} /><span>أرسل لي بريداً بعد كل تقديم</span></label></div>
      <button className="btn clay" disabled={busy}>{busy ? "..." : "حفظ الإعدادات"}</button>{m && <div className={"msg " + (m.ok ? "ok" : "err")}>{m.t}</div>}
    </form></div>);
}
