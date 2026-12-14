import { q, one } from "@/lib/db";
import { hrImport, hrClear } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const n = (await one("SELECT COUNT(*)::int AS n FROM hr_contacts")).n;
  const sample = await q("SELECT * FROM hr_contacts ORDER BY id DESC LIMIT 20");
  return (<><h1>جهات اتصال الموارد البشرية ({n})</h1>
    <p className="note">استورد ملف CSV بالأعمدة: <b dir="ltr">person,title,level,company,city,country,email,phone</b>. قيم country: UAE, KSA, Qatar, Kuwait, Oman, Bahrain. قيم level: Director, Manager, VP, C-Team, Staff. تأكد من أن لديك حق استخدام هذه البيانات قانونياً.</p>
    <form action={hrImport} className="inl"><input type="file" name="file" accept=".csv" required /><button className="btn xs clay">استيراد</button></form>
    <form action={hrClear} style={{ marginTop: ".6rem" }}><button className="btn xs ghost">حذف كل الجهات</button></form>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>الاسم</th><th>المسمى</th><th>المستوى</th><th>الشركة</th><th>الدولة</th><th>البريد</th></tr></thead><tbody>{sample.map((c) => <tr key={c.id}><td>{c.person}</td><td>{c.title}</td><td>{c.level}</td><td>{c.company}</td><td>{c.country}</td><td dir="ltr">{c.email}</td></tr>)}</tbody></table></div></>);
}
