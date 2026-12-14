import { q } from "@/lib/db";
import { testimonialSave } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const rows = await q("SELECT * FROM testimonials ORDER BY id DESC");
  return (<><h1>آراء العملاء</h1><p className="note">أضف آراء حقيقية فقط بموافقة أصحابها؛ تظهر في الصفحة الرئيسية.</p>
    <form action={testimonialSave} className="inl"><input type="hidden" name="act" value="add" /><input name="name" placeholder="الاسم" required /><input name="role" placeholder="الوظيفة" /><input name="body" placeholder="النص" required style={{ minWidth: 300 }} /><button className="btn xs clay">إضافة</button></form>
    <ul className="pts">{rows.map((t) => <li key={t.id}>{t.body}<br /><small>{t.name} {t.role && `— ${t.role}`} {!t.active && "(مخفي)"}</small><form action={testimonialSave} className="inl" style={{ marginTop: 6 }}><input type="hidden" name="id" value={t.id} /><button name="act" value="toggle" className="btn xs ghost">إظهار/إخفاء</button><button name="act" value="delete" className="btn xs ghost">حذف</button></form></li>)}</ul></>);
}
