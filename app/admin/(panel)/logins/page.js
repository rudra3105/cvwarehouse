import { q } from "@/lib/db";
import { PageHead, Card, Badge, Empty, fmtDate } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Login Report" };
export default async function Page({ searchParams: s }) {
  const only = s.f === "fail" ? "WHERE NOT ok" : s.f === "admin" ? "WHERE role='admin'" : "";
  const rows = await q(`SELECT * FROM logins ${only} ORDER BY id DESC LIMIT 300`);
  const st = await q("SELECT COUNT(*) FILTER (WHERE ok AND at>now()-interval '24 hours')::int AS ok24, COUNT(*) FILTER (WHERE NOT ok AND at>now()-interval '24 hours')::int AS fail24 FROM logins");
  return (<>
    <PageHead title="Login Report" sub="Every sign-in attempt (successful and failed) with IP address and browser." />
    <div className="ax-mini" style={{ marginBottom: 20 }}><div><b>{st[0].ok24}</b><span>successful · 24h</span></div><div><b>{st[0].fail24}</b><span>failed · 24h</span></div></div>
    <div className="ax-tabs">{[["", "All"], ["admin", "Administrators"], ["fail", "Failed only"]].map(([k, l]) => <a key={k} href={`/admin/logins${k ? "?f=" + k : ""}`} className={(s.f || "") === k ? "on" : ""}>{l}</a>)}</div>
    <Card flush>{rows.length === 0 ? <Empty title="No sign-ins recorded yet" /> : <div className="ax-tw"><table><thead><tr><th>When</th><th>Account</th><th>Role</th><th>Result</th><th>IP</th><th>Browser</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.id}><td>{fmtDate(r.at, true)}</td><td dir="ltr">{r.email}</td><td>{r.role || "—"}</td><td><Badge t={r.ok ? "success" : "failed"} c={r.ok ? "g" : "r"} /></td><td dir="ltr">{r.ip}</td><td><small style={{ maxWidth: 360 }}>{(r.ua || "").slice(0, 90)}</small></td></tr>)}
    </tbody></table></div>}</Card></>);
}
