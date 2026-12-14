"use client";
import { useState } from "react";
import Link from "next/link";
const LEVELS = ["أي مستوى", "Director", "Manager", "VP", "C-Team", "Staff"];
export default function HrSearch() {
  const [f, setF] = useState({ country: "UAE", level: "", q: "" });
  const [res, setRes] = useState(null); const [page, setPage] = useState(1); const [msg, setMsg] = useState("");
  async function go(pg = 1) {
    setMsg(""); setPage(pg);
    const r = await fetch(`/api/hr?country=${f.country}&level=${encodeURIComponent(f.level)}&q=${encodeURIComponent(f.q)}&page=${pg}`);
    if (r.status === 401) return setMsg("login");
    setRes(await r.json());
  }
  async function open(id) {
    const r = await fetch("/api/hr/open", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) }); const j = await r.json();
    if (!r.ok) return setMsg(j.error);
    setRes((x) => ({ ...x, rows: x.rows.map((c) => (c.id === id ? { ...c, email: j.email, phone: j.phone, opened: true } : c)), credits: j.credits }));
  }
  return (
    <div>
      <div className="head"><span className="eyebrow">البحث</span><h2 className="h2">ابحث عن جهات الاتصال</h2></div>
      <div className="form" style={{ maxWidth: 820 }}>
        <div className="row">
          <label>الدولة<select value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })}>{[["UAE", "الإمارات"], ["KSA", "السعودية"], ["Qatar", "قطر"], ["Kuwait", "الكويت"], ["Oman", "عُمان"], ["Bahrain", "البحرين"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
          <label>المستوى<select value={f.level} onChange={(e) => setF({ ...f, level: e.target.value })}>{LEVELS.map((c, i) => <option key={c} value={i ? c : ""}>{c}</option>)}</select></label>
        </div>
        <label>المسمّى أو الشركة<input value={f.q} onChange={(e) => setF({ ...f, q: e.target.value })} dir="ltr" placeholder="Talent Acquisition" /></label>
        <button className="btn clay" onClick={(e) => { e.preventDefault(); go(1); }}>بحث</button>
        {msg === "login" && <div className="msg err">سجّل الدخول أولاً. <Link href="/sign-in?next=/hr-contacts" style={{ textDecoration: "underline" }}>دخول</Link></div>}
        {msg && msg !== "login" && <div className="msg err">{msg}</div>}
      </div>
      {res && (
        <div style={{ marginTop: "1.5rem" }}>
          <p><b className="num">{res.total}</b> جهة اتصال مطابقة (العدّ مجاني).{res.access ? <> رصيد فتح البريد: <b className="num">{res.credits}</b></> : " لعرض النتائج اشترِ باقة «البحث»."}</p>
          {!res.access && <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}><Link className="btn clay" href="/checkout/hr-search">اشترِ البحث (99 درهم)</Link></div>}
          {res.access && (<div className="tscroll"><table className="tbl full"><thead><tr><th>الاسم</th><th>المسمى</th><th>الشركة</th><th>المدينة</th><th>البريد / الهاتف</th></tr></thead><tbody>
            {res.rows.map((c) => (<tr key={c.id}><td>{c.person}</td><td>{c.title}</td><td>{c.company}</td><td>{c.city}</td><td dir="ltr">{c.opened ? <>{c.email}<br />{c.phone}</> : <button className="btn sm ghost" onClick={() => open(c.id)}>فتح البريد</button>}</td></tr>))}
          </tbody></table></div>)}
          {res.access && res.credits <= 0 && <p className="note">لا رصيد لفتح البريد. <Link href="/checkout/hr-open" style={{ color: "var(--blue)" }}>اشترِ حزمة فتح البريد</Link></p>}
          {res.access && res.total > 10 && <div style={{ display: "flex", gap: ".5rem", marginTop: ".8rem" }}><button className="btn sm ghost" disabled={page <= 1} onClick={() => go(page - 1)}>السابق</button><button className="btn sm ghost" disabled={page * 10 >= res.total} onClick={() => go(page + 1)}>التالي</button></div>}
        </div>
      )}
      <p className="note">يتحمّل صاحب العمل قرار الرد والتوظيف. الخدمة تجد جهة الاتصال فقط.</p>
    </div>
  );
}
