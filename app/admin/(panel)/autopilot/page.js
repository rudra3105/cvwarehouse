import { q } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { autopilotAdmin } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Empty, Stat, fmtDate, Badge } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "AutoPilot" };
export default async function Page({ searchParams: s }) {
  const free = (await getSetting("autopilot_free", "0")) === "1";
  const [[t], profiles, log] = await Promise.all([
    q("SELECT (SELECT COUNT(*) FROM autopilot WHERE active)::int AS active, (SELECT COUNT(*) FROM autopilot_matches WHERE status='applied')::int AS applied, (SELECT COUNT(*) FROM autopilot_matches WHERE status='manual')::int AS manual, (SELECT COUNT(*) FROM applications WHERE auto AND created_at > now() - interval '1 day')::int AS today"),
    q("SELECT a.*, u.email, u.name, (SELECT COUNT(*) FROM autopilot_matches m WHERE m.user_id=a.user_id AND m.status='applied')::int AS n FROM autopilot a JOIN users u ON u.id=a.user_id ORDER BY a.active DESC, a.started_at DESC LIMIT 200"),
    q("SELECT m.*, j.title, j.company, u.email FROM autopilot_matches m JOIN jobs j ON j.id=m.job_id JOIN users u ON u.id=m.user_id ORDER BY m.id DESC LIMIT 60")]);
  return (<><PageHead title="AutoPilot" sub="Automatic applications: candidates set their criteria once; the engine applies to matching jobs when they go live and once a day (cron). Jobs that point to an external website are queued for the candidate to finish manually." /><Saved s={s} />
    {s.ran && <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Run finished: {s.ran.split("-")[0]} applications sent, {s.ran.split("-")[1]} queued for manual apply.</div>}
    <div className="ax-stats"><Stat tone="c1" icon="users" label="Active profiles" n={t.active} /><Stat tone="c2" icon="briefcase" label="Applications sent" n={t.applied} /><Stat tone="c3" icon="chart" label="Sent last 24h" n={t.today} /><Stat tone="c4" icon="chart" label="Manual queue" n={t.manual} /></div>
    <Card title="Access & engine" sub="Who can use AutoPilot: admins, customers with a paid AutoPilot plan, or everyone while free access is on.">
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <form action={autopilotAdmin}><input type="hidden" name="act" value="free" /><input type="hidden" name="on" value={free ? "0" : "1"} /><button className="bt o">{free ? "Free access is ON — turn off" : "Allow all candidates (free access)"}</button></form>
        <form action={autopilotAdmin}><input type="hidden" name="act" value="run" /><button className="bt g">Run engine now</button></form>
      </div></Card>
    <Card flush title="Profiles">{profiles.length === 0 ? <Empty title="No profiles yet" sub="Candidates configure AutoPilot from their account page." /> : <div className="ax-tw"><table><thead><tr><th>Candidate</th><th>Keywords</th><th>Cities</th><th className="n">Limit/day</th><th className="n">Sent</th><th>Status</th><th>Last run</th><th /></tr></thead><tbody>
      {profiles.map((p) => <tr key={p.user_id}><td>{p.name}<br /><small>{p.email}</small></td><td className="rtl">{p.keywords || "—"}</td><td className="rtl">{p.cities || "—"}</td><td className="n">{p.daily_limit}</td><td className="n">{p.n}</td><td><Badge t={p.active ? "active" : "paused"} c={p.active ? "g" : "y"} /></td><td><small>{p.last_run ? fmtDate(p.last_run) : "—"}</small></td><td>{p.active && <form action={autopilotAdmin}><input type="hidden" name="act" value="stop" /><input type="hidden" name="id" value={p.user_id} /><button className="bt o sm">Pause</button></form>}</td></tr>)}</tbody></table></div>}</Card>
    <Card flush title="Recent activity">{log.length === 0 ? <Empty title="Nothing yet" /> : <div className="ax-tw"><table><thead><tr><th>Date</th><th>Candidate</th><th>Job</th><th>Result</th></tr></thead><tbody>{log.map((l) => <tr key={l.id}><td><small>{fmtDate(l.at)}</small></td><td>{l.email}</td><td className="rtl">{l.title} — {l.company}</td><td>{l.status}</td></tr>)}</tbody></table></div>}</Card></>);
}
