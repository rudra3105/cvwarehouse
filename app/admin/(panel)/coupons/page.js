import { q } from "@/lib/db";
import { couponSave, couponToggle } from "@/lib/admin-actions";
import { PageHead, Card, Badge, Empty, Icon, fmtDate } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Coupons" };
export default async function Page() {
  const rows = await q("SELECT * FROM coupons ORDER BY created_at DESC LIMIT 200");
  return (<>
    <PageHead title="Coupons" sub="Percentage discounts applied at checkout. 100% coupons are used for rewards." />
    <Card title="Create coupon"><form action={couponSave} className="ax-form" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))" }}>
      <div className="ax-f"><label>Code</label><input type="text" name="code" required dir="ltr" placeholder="SAVE20" /></div><div className="ax-f"><label>Discount %</label><input type="number" name="percent" min="1" max="100" required /></div>
      <div className="ax-f"><label>Max uses (0 = unlimited)</label><input type="number" name="max_uses" min="0" defaultValue="0" /></div><div className="ax-f"><label>Expires</label><input type="date" name="expires" /></div>
      <div className="ax-f"><label>&nbsp;</label><div><button className="bt g"><Icon n="plus" s={16} />Create</button></div></div></form></Card>
    <Card flush>{rows.length === 0 ? <Empty title="No coupons yet" /> : <div className="ax-tw"><table><thead><tr><th>Code</th><th className="n">Discount</th><th className="n">Used</th><th>Expires</th><th>Status</th><th /></tr></thead><tbody>
      {rows.map((c) => <tr key={c.code}><td dir="ltr"><span className="t">{c.code}</span></td><td className="n">{Number(c.percent)}%</td><td className="n">{c.uses} / {c.max_uses || "∞"}</td><td>{fmtDate(c.expires_at)}</td><td><Badge t={c.active ? "active" : "disabled"} c={c.active ? "g" : "r"} /></td><td><form action={couponToggle} style={{ textAlign: "right" }}><input type="hidden" name="code" value={c.code} /><button className="bt o sm">{c.active ? "Disable" : "Enable"}</button></form></td></tr>)}</tbody></table></div>}</Card></>);
}
