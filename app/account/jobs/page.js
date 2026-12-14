import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { AppStatus, CloseJob } from "@/components/EmployerBits";
export const dynamic = "force-dynamic";
export const metadata = { title: "وظائفي", robots: { index: false } };
const JS = { pending: "بانتظار الموافقة", live: "منشورة", closed: "مغلقة", rejected: "مرفوضة" };
export default async function Page() {
  const u = await requireUser();
  const jobs = await q("SELECT * FROM jobs WHERE employer_id=$1 ORDER BY id DESC", [u.id]);
  const apps = jobs.length ? await q("SELECT * FROM applications WHERE job_id = ANY($1::int[]) ORDER BY id DESC", [jobs.map((j) => j.id)]) : [];
  return (<>
    <section className="phead"><div className="wrap"><h1>وظائفي والمتقدمون</h1><div style={{ marginTop: "1rem" }}><Link className="btn sm clay" href="/post-job-free">انشر وظيفة</Link></div></div></section>
    <section className="sec"><div className="wrap">
      {jobs.length === 0 && <p className="note">لم تنشر وظائف بعد.</p>}
      {jobs.map((j) => (<div className="doc" key={j.id}><h2>{j.title} <small className="note">({JS[j.status] || j.status}{j.featured ? " · مميّزة" : ""} · {j.views} مشاهدة)</small></h2>
        <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>{j.status === "live" && <Link className="btn sm ghost" href={`/jobs/${j.id}`}>عرض</Link>}{j.status === "live" && !j.featured && <Link className="btn sm ghost" href={`/checkout/featured-job?job=${j.id}`}>اجعلها مميّزة</Link>}{j.status !== "closed" && <CloseJob id={j.id} />}</div>
        <div className="tscroll"><table className="tbl full"><thead><tr><th>المتقدم</th><th>التواصل</th><th>السيرة</th><th>الحالة</th></tr></thead><tbody>
          {apps.filter((a) => a.job_id === j.id).map((a) => (<tr key={a.id}><td>{a.name}</td><td dir="ltr">{a.email}<br />{a.phone}</td><td>{a.file_id ? <a style={{ color: "var(--blue)" }} href={`/api/files/${a.file_id}`}>تنزيل</a> : "—"}</td><td><AppStatus id={a.id} status={a.status} /></td></tr>))}
          {!apps.some((a) => a.job_id === j.id) && <tr><td colSpan={4} className="note">لا متقدمين بعد.</td></tr>}
        </tbody></table></div></div>))}
    </div></section></>);
}
