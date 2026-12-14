import { q } from "@/lib/db";
import { templateSave, templateToggle } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const rows = await q("SELECT t.*, p.price_aed FROM templates t LEFT JOIN products p ON p.sku=t.sku ORDER BY tier DESC, id");
  return (<><h1>قوالب السير</h1><p className="note">القوالب المجانية (24) تُولَّد تلقائياً بصيغة Word. أضف قالباً مدفوعاً برفع ملف .docx (أو اتركه فارغاً ليُولَّد من تصميم افتراضي) وحدد سعره.</p>
    <form action={templateSave} className="inl"><input name="name" placeholder="اسم القالب" required /><input name="price" type="number" placeholder="السعر AED" required style={{ width: 110 }} /><input name="color" placeholder="لون HEX" dir="ltr" style={{ width: 100 }} /><select name="layout"><option value="0">شريط علوي</option><option value="1">عمود جانبي</option><option value="2">خط جانبي</option><option value="3">كلاسيكي</option></select><input type="file" name="file" accept=".doc,.docx,.pdf,.zip" /><button className="btn xs clay">إضافة</button></form>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>القالب</th><th>النوع</th><th>السعر</th><th /></tr></thead><tbody>{rows.map((t) => <tr key={t.slug}><td dir="ltr">{t.name}</td><td>{t.tier}</td><td className="num">{t.price_aed ?? "—"}</td><td><form action={templateToggle}><input type="hidden" name="slug" value={t.slug} /><button className="btn xs ghost">{t.active ? "إخفاء" : "إظهار"}</button></form></td></tr>)}</tbody></table></div></>);
}
