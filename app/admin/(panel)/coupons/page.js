import { q } from "@/lib/db";
import { couponSave, couponToggle } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const rows = await q("SELECT * FROM coupons ORDER BY created_at DESC LIMIT 200");
  return (<><h1>الكوبونات</h1>
    <form action={couponSave} className="inl"><input name="code" placeholder="الرمز" dir="ltr" required /><input name="percent" type="number" min="1" max="100" placeholder="%" required style={{ width: 80 }} /><input name="max_uses" type="number" min="0" placeholder="أقصى استخدام (0 = مفتوح)" style={{ width: 200 }} /><input name="expires" type="date" dir="ltr" /><button className="btn xs clay">إنشاء</button></form>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>الرمز</th><th>الخصم</th><th>الاستخدام</th><th>الصلاحية</th><th>الحالة</th><th /></tr></thead><tbody>
      {rows.map((c) => <tr key={c.code}><td dir="ltr">{c.code}</td><td className="num">{Number(c.percent)}%</td><td className="num">{c.uses}/{c.max_uses || "∞"}</td><td>{c.expires_at ? new Date(c.expires_at).toLocaleDateString("en-GB") : "—"}</td><td><span className={"badge " + (c.active ? "g" : "r")}>{c.active ? "فعّال" : "معطّل"}</span></td><td><form action={couponToggle}><input type="hidden" name="code" value={c.code} /><button className="btn xs ghost">تبديل</button></form></td></tr>)}
    </tbody></table></div></>);
}
