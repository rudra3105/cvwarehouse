import { q } from "@/lib/db";
import { campaignAction } from "@/lib/admin-actions";
import { PageHead, Card, Status, Empty, fmtDate } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Subscriptions" };
export default async function Page() {
  const camps = await q("SELECT c.*, o.title, u.email, u.name FROM campaigns c LEFT JOIN orders o ON o.id=c.order_id LEFT JOIN users u ON u.id=c.user_id ORDER BY (c.status='pending') DESC, c.id DESC LIMIT 100");
  const logs = camps.length ? await q("SELECT campaign_id, COUNT(*)::int AS n FROM campaign_logs GROUP BY campaign_id") : [];
  return (<>
    <PageHead title="Subscriptions" sub="AutoPilot plans. A campaign is created automatically when a customer pays. Log the applications your engine sent (one by one, or by CSV: company,title,method,status) — customers see them in their account." />
    {camps.length === 0 && <Card><Empty title="No subscriptions yet" sub="They appear here after the first AutoPilot order is paid." /></Card>}
    {camps.map((c) => (<Card key={c.id} title={`#${c.id} · ${c.title || "AutoPilot"}`} sub={`${c.name || ""} · ${c.email || ""} · started ${fmtDate(c.created_at)} · ${logs.find((l) => l.campaign_id === c.id)?.n || 0} applications logged`} actions={<Status s={c.status} />}>
      <pre style={{ whiteSpace: "pre-wrap", fontSize: 13, background: "#F7F9FC", border: "1px solid #E3E9F0", padding: 12, borderRadius: 10, marginBottom: 14 }} className="rtl">{Object.entries(c.data || {}).filter(([k]) => k !== "cv_file").map(([k, v]) => `${k}: ${v}`).join("\n") || "No intake details"}</pre>
      <div className="ax-grid ax-g3">
        <form action={campaignAction} className="row-a"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="act" value="status" /><select name="status" defaultValue={c.status} style={{ width: 150 }}>{["pending", "active", "paused", "finished"].map((s) => <option key={s}>{s}</option>)}</select><button className="bt o sm">Set status</button></form>
        <form action={campaignAction} className="row-a"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="act" value="import" /><input type="file" name="file" accept=".csv" required style={{ maxWidth: 200 }} /><button className="bt o sm">Import CSV</button></form>
      </div>
      <form action={campaignAction} className="row-a" style={{ marginTop: 12 }}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="act" value="log" /><input type="text" name="company" placeholder="Company" required style={{ maxWidth: 180 }} className="rtl" /><input type="text" name="title" placeholder="Job title" required style={{ maxWidth: 200 }} className="rtl" /><select name="method" style={{ width: 120 }}><option>email</option><option>portal</option><option>extension</option></select><select name="lstatus" style={{ width: 120 }}><option>sent</option><option>viewed</option><option>interview</option><option>rejected</option></select><button className="bt sm">Log application</button></form>
    </Card>))}</>);
}
