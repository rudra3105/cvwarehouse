import { q } from "@/lib/db";
import { productSave } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
const Row = ({ p = {} }) => (
  <form action={productSave} className="inl" style={{ padding: ".5rem 0", borderBottom: "1px solid var(--line)" }}>
    <input name="sku" defaultValue={p.sku} placeholder="sku" readOnly={!!p.sku} dir="ltr" style={{ width: 150 }} />
    <input name="name" defaultValue={p.name} placeholder="الاسم" style={{ width: 200 }} />
    <input name="price" type="number" step="0.01" defaultValue={p.price_aed} placeholder="AED" style={{ width: 90 }} dir="ltr" />
    <select name="kind" defaultValue={p.kind || "service"}>{["service", "autopilot", "hr_search", "hr_open", "job_featured"].map((k) => <option key={k}>{k}</option>)}</select>
    <select name="intake" defaultValue={p.intake || "none"}>{["none", "cv", "brief", "campaign"].map((k) => <option key={k}>{k}</option>)}</select>
    <input name="descr" defaultValue={p.descr} placeholder="وصف" style={{ width: 180 }} />
    <input name="sort" type="number" defaultValue={p.sort || 100} style={{ width: 64 }} />
    <label className="inl"><input type="checkbox" name="active" defaultChecked={p.active ?? true} />فعّال</label>
    <button className="btn xs">{p.sku ? "حفظ" : "إضافة"}</button>
  </form>);
export default async function Page() {
  const rows = await q("SELECT * FROM products ORDER BY sort, sku");
  return (<><h1>المنتجات والأسعار</h1><p className="note">الأسعار بالدرهم الإماراتي. تنعكس فوراً في صفحات الباقات والدفع. النوع «kind» يحدد ما يحصل عليه العميل بعد الدفع (autopilot ينشئ حملة، hr_search/hr_open يمنح صلاحيات البحث).</p>
    <h2>إضافة منتج</h2><Row />
    <h2>الحالية</h2>{rows.map((p) => <Row key={p.sku} p={{ ...p, price_aed: Number(p.price_aed) }} />)}</>);
}
