"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const TABS = [["clean", "البسيط"], ["modern", "العصري"], ["premium", "مدفوعة"]];
export default function Templates() {
  const [list, setList] = useState([]); const [t, setT] = useState("clean"); const [msg, setMsg] = useState("");
  useEffect(() => { fetch("/api/templates").then((r) => r.json()).then(setList).catch(() => {}); }, []);
  const shown = list.filter((x) => (t === "premium" ? x.tier === "premium" : x.tier === "free" && x.grp === t));
  async function dl(x) {
    setMsg("");
    const r = await fetch(`/api/templates/${x.slug}`);
    if (!r.ok) { const j = await r.json().catch(() => ({})); if (j.error === "locked" && x.sku) return (window.location.href = `/checkout/${x.sku}`); return setMsg(j.message || "تعذّر التنزيل"); }
    const b = await r.blob(); const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `${x.slug}.docx`; a.click();
  }
  return (
    <div>
      <div className="head"><span className="eyebrow">المعرض</span><h2 className="h2">قوالب السير الذاتية (Word)</h2></div>
      <div className="tabs" role="tablist">{TABS.map(([k, l]) => <button key={k} role="tab" aria-selected={t === k} onClick={() => setT(k)}>{l}</button>)}</div>
      {msg && <div className="msg err" style={{ padding: ".8rem 1rem", marginBottom: "1rem" }}>{msg} <Link href="/register" style={{ textDecoration: "underline" }}>إنشاء حساب</Link></div>}
      <div className="tgrid">
        {shown.map((x) => (
          <div className="tcard" key={x.slug}>
            <div className="paper" style={{ borderTop: `8px solid #${x.config?.color || "0878B8"}` }}><i /><i /><i /><i /><i /></div>
            <b dir="ltr">{x.name}</b>
            <button className="btn sm clay" onClick={() => dl(x)}>{x.tier === "free" ? "تنزيل مجاني" : "شراء / تنزيل"}</button>
          </div>
        ))}
        {shown.length === 0 && <p className="note">لا قوالب في هذا القسم بعد.</p>}
      </div>
      <p className="note">ملفات Word (.docx) قابلة للتعديل بمقاس A4، وتُنزَّل قالبان مجانيان لكل متصفح بلا حساب، والمزيد بعد التسجيل. الاستخدام لطلباتك أو لطلبات عملائك فقط.</p>
    </div>
  );
}
