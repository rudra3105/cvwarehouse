import { q } from "@/lib/db";
import { userAction } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page({ searchParams: s }) {
  const like = s.q ? `%${s.q}%` : null;
  const users = await q(`SELECT u.*, (SELECT COUNT(*)::int FROM orders o WHERE o.user_id=u.id AND o.status='paid') AS orders FROM users u ${like ? "WHERE email ILIKE $1 OR name ILIKE $1" : ""} ORDER BY id DESC LIMIT 200`, like ? [like] : []);
  return (<><h1>العملاء</h1>
    <form className="inl"><input name="q" defaultValue={s.q || ""} placeholder="بحث بالاسم أو البريد" /><button className="btn xs">بحث</button></form>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>الاسم</th><th>البريد</th><th>الدور</th><th>طلبات</th><th>كود الإحالة</th><th>إجراء</th></tr></thead><tbody>
      {users.map((u) => (<tr key={u.id}><td className="num">{u.id}</td><td>{u.name}<br /><small>{u.phone}</small></td><td dir="ltr">{u.email}</td><td><span className="badge">{u.role}</span>{!u.active && <span className="badge r">معطّل</span>}</td><td className="num">{u.orders}</td><td className="num">{u.ref_code}</td>
        <td><form action={userAction} className="inl"><input type="hidden" name="id" value={u.id} /><select name="act" defaultValue=""><option value="" disabled>تغيير…</option><option value="candidate">باحث عن عمل</option><option value="employer">صاحب عمل</option><option value="admin">مدير</option><option value="toggle">تفعيل/تعطيل</option></select><button className="btn xs ghost">تنفيذ</button></form></td></tr>))}
    </tbody></table></div></>);
}
