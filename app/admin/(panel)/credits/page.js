import { q } from "@/lib/db";
import { creditsGrant } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Empty, Icon } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Credits" };
const L = { hr_open: "HR e-mail credits", hr_search: "HR search access", job_featured: "Featured job slots" };
export default async function Page({ searchParams: s }) {
  const rows = await q(`SELECT u.id,u.email,u.name, COALESCE(SUM(e.qty) FILTER (WHERE e.kind='hr_open'),0)::int AS open_total,
     (SELECT COUNT(*)::int FROM hr_opened h WHERE h.user_id=u.id) AS used, COALESCE(SUM(e.qty) FILTER (WHERE e.kind='hr_search'),0)::int AS search, COALESCE(SUM(e.qty) FILTER (WHERE e.kind='job_featured'),0)::int AS featured
     FROM users u JOIN entitlements e ON e.user_id=u.id GROUP BY u.id ORDER BY u.id DESC LIMIT 200`);
  return (<>
    <PageHead title="Credits" sub="Credits are granted automatically after a paid order. You can also grant them manually (gifts, support, corrections)." />
    <Saved s={s} />
    <Card title="Grant credits"><form action={creditsGrant} className="ax-form">
      <div className="ax-f"><label>User e-mail</label><input type="email" name="email" required dir="ltr" placeholder="user@example.com" /></div>
      <div className="ax-f"><label>Credit type</label><select name="kind">{Object.entries(L).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></div>
      <div className="ax-f"><label>Quantity</label><input type="number" name="qty" min="1" defaultValue="25" /><small>Ignored for “HR search access” (it is on/off).</small></div>
      <div className="ax-f"><label>&nbsp;</label><div><button className="bt g"><Icon n="plus" s={16} />Grant</button></div></div></form></Card>
    <Card flush title="Balances">{rows.length === 0 ? <Empty title="No credits issued yet" /> : <div className="ax-tw"><table><thead><tr><th>User</th><th className="n">HR e-mail credits (left / total)</th><th>HR search</th><th className="n">Featured slots</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.id}><td><span className="t">{r.name}</span><small dir="ltr">{r.email}</small></td><td className="n">{Math.max(0, r.open_total - r.used)} / {r.open_total}</td><td>{r.search ? <span className="bg g">active</span> : "—"}</td><td className="n">{r.featured}</td></tr>)}</tbody></table></div>}</Card></>);
}
