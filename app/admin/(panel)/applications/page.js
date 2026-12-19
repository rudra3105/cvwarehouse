import Link from "next/link";
import { q } from "@/lib/db";
import { appStatus } from "@/lib/admin-actions2";
import { PageHead, Card, Empty, ago } from "@/components/admin/ui";
import { AutoSubmit } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Applications" };
export default async function Page({ searchParams: s }) {
  const p = [], w = []; if (s.job) { p.push(Number(s.job)); w.push(`a.job_id=$${p.length}`); } if (s.q) { p.push(`%${s.q}%`); w.push(`(a.name ILIKE $${p.length} OR a.email ILIKE $${p.length} OR j.title ILIKE $${p.length})`); }
  const rows = await q(`SELECT a.*, j.title, j.company FROM applications a JOIN jobs j ON j.id=a.job_id ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY a.id DESC LIMIT 300`, p);
  return (<>
    <PageHead title="Applications" sub="Every application submitted through the job board." />
    <Card flush><form className="ax-bar"><input type="search" name="q" placeholder="Search applicant or job…" defaultValue={s.q || ""} /><button className="bt o">Search</button></form>
      {rows.length === 0 ? <Empty title="No applications yet" /> : <div className="ax-tw"><table><thead><tr><th>Applicant</th><th>Job</th><th>CV</th><th>Applied</th><th>Status</th></tr></thead><tbody>
        {rows.map((a) => <tr key={a.id}><td><span className="t">{a.name}</span><small dir="ltr">{a.email} · {a.phone}</small></td><td className="rtl"><Link href={`/jobs/${a.job_id}`} target="_blank" className="t">{a.title}</Link><small>{a.company}</small></td>
          <td>{a.file_id ? <a href={`/api/files/${a.file_id}`} className="bt o sm">Download</a> : "—"}</td><td><small>{ago(a.created_at)}</small></td>
          <td><form action={appStatus}><input type="hidden" name="id" value={a.id} /><AutoSubmit name="status" defaultValue={a.status}>{["new", "reviewed", "shortlisted", "rejected", "hired"].map((x) => <option key={x}>{x}</option>)}</AutoSubmit></form></td></tr>)}
      </tbody></table></div>}</Card></>);
}
