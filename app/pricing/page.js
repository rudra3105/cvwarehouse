import Pricing from "@/components/Pricing";
import Roi from "@/components/Roi";
import { plans, comparison } from "@/lib/content";
export const metadata = { title: "الباقات والأسعار", description: "باقات Lite وAutoPilot وUnfair Advantage وInner Circle بأسعار شفافة، وبـ 14 عملة." };
export default function Page() {
  return (
    <>
      <section className="phead"><div className="wrap"><h1>الباقات والأسعار</h1><p>أسعار واضحة، بلا عقود وبلا رسوم مخفية. اعرضها بعملتك من القائمة أدناه.</p></div></section>
      <section className="sec"><div className="wrap"><Pricing /></div></section>
      <section className="sec alt" id="compare"><div className="wrap">
        <div className="head"><span className="eyebrow">مقارنة</span><h2 className="h2">ماذا تشمل كل باقة؟</h2></div>
        <div className="tscroll"><table className="tbl full cmp">
          <thead><tr><th>الميزة</th>{plans.map((p) => <th key={p.id}>{p.name}</th>)}</tr></thead>
          <tbody>{comparison.map(([t, v]) => <tr key={t}><td>{t}</td>{v.map((x, i) => <td key={i} className={x ? "y" : "n"} aria-label={x ? "مشمول" : "غير مشمول"}>{x ? "✓" : "—"}</td>)}</tr>)}</tbody>
        </table></div>
      </div></section>
      <section className="sec"><div className="wrap"><Roi /></div></section>
    </>
  );
}
