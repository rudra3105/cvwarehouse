"use client";
import Link from "next/link";
import { plans, currencies } from "@/lib/content";
import { useCurrency } from "./Currency";
export default function Pricing() {
  const { code, set, fmt, price } = useCurrency();
  const SKU = { lite: "autopilot-lite", autopilot: "autopilot-2m", unfair: "autopilot-3m", inner: "autopilot-inner" };
  return (
    <>
      <div className="cur">
        <label htmlFor="cur">اعرض الأسعار بـ</label>
        <select id="cur" value={code} onChange={(e) => set(e.target.value)}>
          {currencies.map((c) => <option key={c.code} value={c.code}>{c.name} ({c.code})</option>)}
        </select>
      </div>
      <div className="plans">
        {plans.map((p) => (
          <article key={p.id} className={"plan rv" + (p.featured ? " feat" : "")}>
            <div className="nm">
              {p.tag && <span className="tg">{p.tag}</span>}
              <h3>{p.name}</h3>
              <span>{p.ar}</span>
            </div>
            <div>
              <div className="pr"><span className="num">{fmt(price(SKU[p.id], p.price))}</span><small>{code}</small></div>
              <div className="per">{p.period}</div>
            </div>
            <ul>{p.features.map((f) => <li key={f}>{f}</li>)}</ul>
            <Link href={`/checkout/${SKU[p.id]}`} className="btn">اختر هذه الباقة</Link>
          </article>
        ))}
      </div>
      <p className="note">الأسعار الأساسية بالدرهم الإماراتي (AED)، وأسعار العملات الأخرى تقريبية لأغراض العرض فقط.</p>
    </>
  );
}
