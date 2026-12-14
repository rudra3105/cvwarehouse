"use client";
import { useEffect, useState } from "react";
const rows = [
  ["مدير مشاريع", "شركة تطوير عقاري · دبي", "نموذج التقديم"],
  ["محاسب أول", "مجموعة تجارية · الرياض", "بريد إلكتروني"],
  ["مهندس مدني", "مقاول رئيسي · الدوحة", "نموذج التقديم"],
  ["مسؤول موارد بشرية", "قطاع الضيافة · أبوظبي", "بريد إلكتروني"],
  ["مدير مبيعات", "شركة تقنية · جدة", "نموذج التقديم"],
];
export default function Dashboard() {
  const [s, setS] = useState(1);
  const [n, setN] = useState(41);
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { setS(99); return; }
    const t = setInterval(() => setS((x) => { if (x > rows.length + 2) { setN((v) => v + rows.length); return 0; } return x + 1; }), 1500);
    return () => clearInterval(t);
  }, []);
  return (
    <div aria-hidden="true">
      <div className="dash">
        <div className="bar"><i /><i /><i /><b>لوحة التحكم</b></div>
        <div className="top">
          <div><small>طلبات مُرسلة اليوم</small><strong className="num">{n + Math.min(Math.max(s - 1, 0), rows.length)}</strong></div>
          <span className="live">يعمل الآن</span>
        </div>
        {rows.map(([t, c, m], i) => {
          const p = s - i;
          const st = p < 0 ? ["w", "في الانتظار"] : p === 0 ? ["s", "جارٍ التقديم…"] : ["d", "تم التقديم ✓"];
          return (
            <div className="row" key={t}>
              <b>{t}</b><span>{c} · {m}</span>
              <em className={"chip " + st[0]} style={{ fontStyle: "normal" }}>{st[1]}</em>
            </div>
          );
        })}
        <div className="note"><em>م</em><div>تمت مراجعة سيرتك الذاتية من المستشار قبل بدء الحملة. أي تعديل تطلبه يُطبَّق على الطلبات القادمة.</div></div>
      </div>
      <div className="dash-cap">مثال توضيحي لشكل لوحة التحكم</div>
    </div>
  );
}
