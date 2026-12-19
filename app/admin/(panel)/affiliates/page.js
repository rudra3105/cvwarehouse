import { q } from "@/lib/db";
import { referralAction, claimAction } from "@/lib/admin-actions";
import { PageHead, Card, Empty, Status } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Referrals" };
export default async function Page() {
  const refs = await q("SELECT r.*, u.email AS owner FROM referrals r LEFT JOIN users u ON u.ref_code=r.ref_code ORDER BY r.id DESC LIMIT 200");
  const claims = await q("SELECT c.*, u.email FROM reward_claims c LEFT JOIN users u ON u.id=c.user_id ORDER BY c.id DESC");
  const totals = await q("SELECT ref_code, SUM(commission_aed) AS due FROM referrals WHERE status IN ('pending','approved') GROUP BY ref_code ORDER BY due DESC LIMIT 20");
  return (<>
    <PageHead title="Referrals" sub="Affiliate commissions and “refer & earn” rewards. Approve a commission, then mark it paid after you transfer the money (payouts happen outside the platform)." />
    <div className="ax-grid ax-g2"><Card title="Unpaid commissions">{totals.length ? <ul className="ax-list">{totals.map((t) => <li key={t.ref_code}><b dir="ltr">{t.ref_code}</b><span>{Number(t.due).toFixed(2)} AED</span></li>)}</ul> : <p style={{ color: "#64748B" }}>Nothing owed.</p>}</Card>
      <Card flush title="Reward claims">{claims.length === 0 ? <Empty title="No claims yet" /> : <div className="ax-tw"><table><tbody>{claims.map((c) => <tr key={c.id}><td dir="ltr">{c.email}</td><td>{c.choice === "cvd" ? "CV distribution" : "AutoPilot month"}</td><td><Status s={c.status} />{c.coupon && <b dir="ltr"> {c.coupon}</b>}</td><td>{c.status === "pending" && <form action={claimAction} className="row-a"><input type="hidden" name="id" value={c.id} /><button name="act" value="approve" className="bt g sm">Approve</button><button name="act" value="reject" className="bt o sm">Reject</button></form>}</td></tr>)}</tbody></table></div>}</Card></div>
    <Card flush title="Commissions">{refs.length === 0 ? <Empty title="No referrals yet" /> : <div className="ax-tw"><table><thead><tr><th>#</th><th>Affiliate</th><th>Order</th><th className="n">Amount</th><th className="n">Commission</th><th>Status</th></tr></thead><tbody>
      {refs.map((r) => <tr key={r.id}><td>{r.id}</td><td dir="ltr">{r.owner || r.ref_code}</td><td dir="ltr">#{r.order_id} {r.referred_email}</td><td className="n">{Number(r.amount_aed)}</td><td className="n">{Number(r.commission_aed)}</td>
        <td><form action={referralAction} className="row-a"><input type="hidden" name="id" value={r.id} /><select name="status" defaultValue={r.status} style={{ width: 130 }}>{["pending", "approved", "paid", "rejected"].map((s) => <option key={s}>{s}</option>)}</select><button className="bt o sm">Save</button></form></td></tr>)}</tbody></table></div>}</Card></>);
}
