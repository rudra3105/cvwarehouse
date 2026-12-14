import { q } from "@/lib/db";
import { jobAction } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const jobs = await q("SELECT j.*, (SELECT COUNT(*)::int FROM applications a WHERE a.job_id=j.id) AS apps FROM jobs j ORDER BY (status='pending') DESC, id DESC LIMIT 200");
  return (<><h1>الوظائف</h1><p className="note">الوظائف الجديدة من أصحاب العمل تنتظر موافقتك (يمكن تفعيل الموافقة التلقائية من الإعدادات). تظهر الوظيفة المعتمدة 15 يوماً.</p>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>الوظيفة</th><th>الحالة</th><th>متقدمون</th><th>مشاهدات</th><th /></tr></thead><tbody>
      {jobs.map((j) => <tr key={j.id}><td className="num">{j.id}</td><td><b>{j.title}</b><br /><small>{j.company} · {j.city} · {j.type}</small><details><summary className="note">الوصف</summary><p style={{ whiteSpace: "pre-wrap", fontSize: ".85rem" }}>{j.descr}</p></details></td><td><span className={"badge " + (j.status === "live" ? "g" : j.status === "pending" ? "y" : "r")}>{j.status}</span>{j.featured && <span className="badge">مميّزة</span>}</td><td className="num">{j.apps}</td><td className="num">{j.views}</td>
        <td><form action={jobAction} className="inl"><input type="hidden" name="id" value={j.id} />{j.status !== "live" && <button name="act" value="approve" className="btn xs clay">اعتماد</button>}{j.status === "pending" && <button name="act" value="reject" className="btn xs ghost">رفض</button>}<button name="act" value="feature" className="btn xs ghost">تمييز</button><button name="act" value="delete" className="btn xs ghost">حذف</button></form></td></tr>)}
    </tbody></table></div></>);
}
