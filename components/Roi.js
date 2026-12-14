"use client";
import { useMemo, useState } from "react";
import { plans } from "@/lib/content";
import { useCurrency } from "./Currency";
export default function Roi() {
  const { code, fmt } = useCurrency();
  const [salary, setSalary] = useState(12000);
  const [raise, setRaise] = useState(20);
  const [plan, setPlan] = useState("unfair");
  const r = useMemo(() => {
    const p = plans.find((x) => x.id === plan);
    const gain = (salary * raise) / 100;
    const months = gain > 0 ? p.price / gain : 0;
    return { cost: p.price, gain, months, year: gain * 12 - p.price };
  }, [salary, raise, plan]);
  return (
    <div className="roi rv">
      <div>
        <h3>احسب عائد استثمارك</h3>
        <p style={{ opacity: .8, marginTop: ".4rem" }}>قدّر الزيادة المتوقعة في دخلك ومتى تسترد تكلفة الباقة.</p>
        <label htmlFor="sal">راتبك الشهري الحالي (AED): <b className="num">{salary.toLocaleString("en-US")}</b></label>
        <input id="sal" type="range" min="2000" max="60000" step="500" value={salary} onChange={(e) => setSalary(+e.target.value)} />
        <label htmlFor="rs">الزيادة المتوقعة في الراتب: <b className="num">{raise}%</b></label>
        <input id="rs" type="range" min="5" max="60" step="1" value={raise} onChange={(e) => setRaise(+e.target.value)} />
        <label htmlFor="pl">الباقة</label>
        <select id="pl" value={plan} onChange={(e) => setPlan(e.target.value)}>
          {plans.map((p) => <option key={p.id} value={p.id}>{p.name} — {p.price} AED</option>)}
        </select>
      </div>
      <div className="out">
        <div><span>زيادة شهرية متوقعة</span><b><span className="num">+{fmt(r.gain)}</span> {code}</b></div>
        <div><span>مدة استرداد التكلفة</span><b>{r.months < 1 ? "أقل من شهر" : <><span className="num">{r.months.toFixed(1)}</span> شهر</>}</b></div>
        <div><span>صافي المكسب في السنة الأولى</span><b><span className="num">{r.year < 0 ? "−" : "+"}{fmt(Math.abs(r.year))}</span> {code}</b></div>
        <span style={{ fontSize: ".8rem" }}>تقدير توضيحي مبني على مدخلاتك وليس وعداً بنتيجة.</span>
      </div>
    </div>
  );
}
