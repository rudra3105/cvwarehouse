"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
const LAYOUTS = ["Band", "Sidebar", "Rule", "Classic", "Right Panel", "Split Header", "Timeline", "Elegant", "Block"];
function Mini({ l = 0, c = "0878B8" }) {
  const k = "#" + c, g = "#D9DEE5", L = (x, y, w, f = g) => <rect key={x + "-" + y + "-" + w} x={x} y={y} width={w} height="3" rx="1.5" fill={f} />;
  const body = (x0, w, y0 = 60) => [0, 1, 2, 3, 4, 5, 6].map((i) => L(x0, y0 + i * 11, i % 3 === 2 ? w * 0.6 : w));
  let n;
  if (l === 0) n = <><rect width="100" height="36" fill={k} />{L(10, 12, 40, "#fff")}{body(10, 80, 50)}</>;
  else if (l === 1) n = <><rect width="34" height="140" fill={k} opacity=".16" />{L(6, 12, 22, k)}{body(6, 22, 30)}{body(42, 52, 14)}</>;
  else if (l === 2) n = <>{L(10, 10, 50, k)}<rect x="10" y="40" width="2" height="12" fill={k} />{body(16, 74, 40)}</>;
  else if (l === 3) n = <>{L(30, 10, 40, k)}{L(36, 18, 28)}{body(10, 80, 38)}</>;
  else if (l === 4) n = <><rect x="68" width="32" height="140" fill={k} />{L(8, 12, 40, k)}{body(8, 54, 34)}{body(72, 22, 20, "#fff")}</>;
  else if (l === 5) n = <>{L(8, 10, 40, k)}{L(66, 10, 26)}<rect x="8" y="34" width="84" height="6" fill={k} />{body(8, 84, 48)}</>;
  else if (l === 6) n = <>{L(8, 10, 44, k)}<rect x="30" y="34" width="1.5" height="90" fill={k} />{body(36, 56, 36)}{[0, 1, 2].map((i) => L(8, 38 + i * 30, 16, k))}</>;
  else if (l === 7) n = <>{L(26, 10, 48, "#444")}{L(34, 18, 32, k)}<rect x="10" y="30" width="80" height=".8" fill={g} />{body(10, 80, 38)}</>;
  else n = <><rect x="8" y="8" width="20" height="20" fill={k} />{L(34, 12, 44, "#444")}{L(34, 20, 30, k)}<rect x="8" y="36" width="84" height="22" fill="#F0F2F5" />{body(8, 84, 68)}</>;
  return <svg viewBox="0 0 100 140" className="mini" aria-hidden="true"><rect width="100" height="140" fill="#fff" />{n}</svg>;
}
const TABS = [["clean", "البسيط"], ["modern", "العصري"], ["premium", "مدفوعة"]];
export default function Templates() {
  const [list, setList] = useState([]); const [t, setT] = useState("clean"); const [msg, setMsg] = useState(""); const [lay, setLay] = useState(-1);
  useEffect(() => { fetch("/api/templates").then((r) => r.json()).then(setList).catch(() => {}); }, []);
  const shown = list.filter((x) => (t === "premium" ? x.tier === "premium" && (lay < 0 || x.config?.layout === lay) : x.tier === "free" && x.grp === t));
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
      {t === "premium" && <div className="tabs" role="group" aria-label="التصميم" style={{ marginTop: ".6rem" }}><button aria-selected={lay < 0} onClick={() => setLay(-1)}>الكل ({list.filter((x) => x.tier === "premium").length})</button>{LAYOUTS.map((n, i) => <button key={n} aria-selected={lay === i} onClick={() => setLay(i)} dir="ltr">{n}</button>)}</div>}
      <div className="tgrid">
        {shown.map((x) => (
          <div className="tcard" key={x.slug}>
            <div className="paper2"><Mini l={x.config?.layout || 0} c={x.config?.color || "0878B8"} /></div>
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
