import Link from "next/link";
import { q } from "@/lib/db";
import { jobAction } from "@/lib/admin-actions";
import { PageHead, Card, Status, Empty, Badge, Icon, ago } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Job Listings" };
export default async function Page({ searchParams: s }) {
  const st = ["pending", "live", "rejected"].includes(s.status) ? s.status : null; const p = [], w = [];
  if (st) { p.push(st); w.push(`j.status=$${p.length}`); } if (s.q) { p.push(`%${s.q}%`); w.push(`(j.title ILIKE $${p.length} OR j.company ILIKE $${p.length})`); }
  const jobs = await q(`SELECT j.*, (SELECT COUNT(*)::int FROM applications a WHERE a.job_id=j.id) AS apps FROM jobs j ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY (j.status='pending') DESC, j.id DESC LIMIT 300`, p);
  const cnt = Object.fromEntries((await q("SELECT status, COUNT(*)::int n FROM jobs GROUP BY status")).map((r) => [r.status, r.n]));
  return (<>
    <PageHead title="Job Listings" sub="Approve employer submissions, feature jobs and moderate the board. Turn on auto-approval in Settings → Configuration Options."><Link href="/post-job-free" target="_blank" className="bt o">Post a job (site form)</Link></PageHead>
    <div className="ax-tabs">{[["", "All", Object.values(cnt).reduce((a, b) => a + b, 0)], ["pending", "Pending", cnt.pending || 0], ["live", "Live", cnt.live || 0], ["rejected", "Rejected", cnt.rejected || 0]].map(([k, l, n]) => <a key={k} href={`/admin/jobs${k ? "?status=" + k : ""}`} className={(s.status || "") === k ? "on" : ""}>{l} <small style={{ opacity: .7 }}>({n})</small></a>)}</div>
    <Card flush>
      <form className="ax-bar"><input type="search" name="q" placeholder="Search title or company…" defaultValue={s.q || ""} />{st && <input type="hidden" name="status" value={st} />}<button className="bt o">Search</button></form>
      {jobs.length === 0 ? <Empty title="No jobs found" /> : <div className="ax-tw"><table><thead><tr><th>Job</th><th>Status</th><th>Applicants</th><th>Views</th><th>Posted</th><th /></tr></thead><tbody>
        {jobs.map((j) => <tr key={j.id}><td style={{ maxWidth: 420 }}><span className="t rtl"><Link href={`/jobs/${j.id}`} target="_blank">{j.title}</Link></span><small className="rtl">{j.company} · {j.city} · {j.type}{j.source ? ` · feed: ${j.source}` : ""}</small></td>
          <td><Status s={j.status} /> {j.featured && <Badge t="featured" c="y" />}</td><td className="n">{j.apps}</td><td className="n">{j.views}</td><td><small>{ago(j.created_at)}</small></td>
          <td><form action={jobAction} className="row-a" style={{ justifyContent: "flex-end" }}><input type="hidden" name="id" value={j.id} />
            {j.status !== "live" && <button name="act" value="approve" className="bt g sm"><Icon n="check" s={14} />Approve</button>}{j.status === "pending" && <button name="act" value="reject" className="bt o sm">Reject</button>}
            <button name="act" value="feature" className="bt o sm"><Icon n="star" s={14} />{j.featured ? "Unfeature" : "Feature"}</button><Confirm name="act" value="delete" msg="Delete this job and its applications?"><Icon n="trash" s={14} /></Confirm></form></td></tr>)}
      </tbody></table></div>}
    </Card></>);
}
