import Link from "next/link";
import { q } from "@/lib/db";
import { userOp } from "@/lib/admin-actions2";
import { PageHead, Card, Badge, Empty, ago, fmtDate } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export async function generateMetadata({ searchParams: s }) { return { title: s.role === "employer" ? "Employers" : "Jobseekers" }; }
export default async function Page({ searchParams: s }) {
  const role = s.role === "employer" ? "employer" : "candidate"; const p = [role], w = ["u.role=$1"];
  if (s.q) { p.push(`%${s.q}%`); w.push(`(u.email ILIKE $${p.length} OR u.name ILIKE $${p.length} OR u.org ILIKE $${p.length})`); }
  const rows = await q(`SELECT u.*, (SELECT COUNT(*)::int FROM orders o WHERE o.user_id=u.id AND o.status='paid') AS orders,
     (SELECT COUNT(*)::int FROM applications a WHERE a.user_id=u.id) AS apps, (SELECT COUNT(*)::int FROM jobs j WHERE j.employer_id=u.id) AS jobs
     FROM users u WHERE ${w.join(" AND ")} ORDER BY u.id DESC LIMIT 300`, p);
  const back = `/admin/users?role=${role}`; const emp = role === "employer";
  const fields = await q("SELECT id,label FROM fields WHERE scope=$1", [role]);
  return (<>
    <PageHead title={emp ? "Employers" : "Jobseekers"} sub={emp ? "Companies that post jobs. Suspended accounts cannot sign in." : "Candidates who registered on the site."}><a className="bt o" href={`/admin/m/${emp ? "employer" : "jobseeker"}_fields`}>Custom fields</a></PageHead>
    <div className="ax-tabs"><a href="/admin/users?role=employer" className={emp ? "on" : ""}>Employers</a><a href="/admin/users?role=candidate" className={!emp ? "on" : ""}>Jobseekers</a></div>
    <Card flush>
      <form className="ax-bar"><input type="hidden" name="role" value={role} /><input type="search" name="q" placeholder="Search name, e-mail or company…" defaultValue={s.q || ""} /><button className="bt o">Search</button></form>
      {rows.length === 0 ? <Empty title="No accounts yet" /> : <div className="ax-tw"><table><thead><tr><th>Name</th><th>Contact</th><th>{emp ? "Company" : "Sector"}</th><th className="n">{emp ? "Jobs" : "Applications"}</th><th className="n">Orders</th><th>Joined</th><th>Status</th><th /></tr></thead><tbody>
        {rows.map((u) => <tr key={u.id}><td><span className="t rtl">{u.name}</span>{fields.length > 0 && Object.keys(u.meta || {}).length > 0 && <details><summary style={{ cursor: "pointer", color: "#0878B8", fontSize: 12.5 }}>Profile fields</summary><small className="rtl">{fields.map((f) => `${f.label}: ${u.meta[f.id] ?? "—"}`).join(" · ")}</small></details>}</td>
          <td dir="ltr"><small style={{ color: "#0F1B2A" }}>{u.email}</small><small>{u.phone}</small></td><td className="rtl">{emp ? u.org : u.sector}</td><td className="n">{emp ? u.jobs : u.apps}</td><td className="n">{u.orders}</td><td><small>{fmtDate(u.created_at)}<br />last: {ago(u.last_login)}</small></td>
          <td>{u.active ? <Badge t="active" c="g" /> : <Badge t="suspended" c="r" />}{u.oauth && <small>via {u.oauth}</small>}</td>
          <td><form action={userOp} className="row-a" style={{ justifyContent: "flex-end" }}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="_back" value={back} />
            <button name="op" value="toggle" className="bt o sm">{u.active ? "Suspend" : "Activate"}</button><button name="op" value={emp ? "candidate" : "employer"} className="bt o sm">Make {emp ? "jobseeker" : "employer"}</button>
            <Confirm name="op" value="erase" msg="Erase this person's personal data (GDPR)? Orders are kept anonymised. This cannot be undone.">Erase data</Confirm></form></td></tr>)}
      </tbody></table></div>}
    </Card></>);
}
