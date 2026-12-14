import { q } from "@/lib/db";
import { referralAction, claimAction } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const refs = await q("SELECT r.*, u.email AS owner, u.name AS owner_name FROM referrals r LEFT JOIN users u ON u.ref_code=r.ref_code ORDER BY r.id DESC LIMIT 200");
  const claims = await q("SELECT c.*, u.email FROM reward_claims c LEFT JOIN users u ON u.id=c.user_id ORDER BY c.id DESC");
  const totals = await q("SELECT ref_code, SUM(commission_aed) AS due FROM referrals WHERE status IN ('pending','approved') GROUP BY ref_code ORDER BY due DESC LIMIT 20");
  return (<><h1>الشركاء والإحالات</h1>
    <h2>عمولات الإحالة</h2><p className="note">اعتمد العمولة ثم علّمها «مدفوعة» بعد التحويل للشريك (التحويل خارج المنصة).</p>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>الشريك</th><th>الطلب</th><th>المبلغ</th><th>العمولة</th><th>الحالة</th></tr></thead><tbody>
      {refs.map((r) => <tr key={r.id}><td className="num">{r.id}</td><td dir="ltr">{r.owner || r.ref_code}</td><td dir="ltr">#{r.order_id} {r.referred_email}</td><td className="num">{Number(r.amount_aed)}</td><td className="num">{Number(r.commission_aed)}</td>
        <td><form action={referralAction} className="inl"><input type="hidden" name="id" value={r.id} /><select name="status" defaultValue={r.status}>{["pending", "approved", "paid", "rejected"].map((s) => <option key={s}>{s}</option>)}</select><button className="btn xs ghost">حفظ</button></form></td></tr>)}
    </tbody></table></div>
    <h2>مستحقات غير مدفوعة</h2><ul className="pts">{totals.map((t) => <li key={t.ref_code}><b dir="ltr">{t.ref_code}</b> — {Number(t.due).toFixed(2)} AED</li>)}{!totals.length && <li className="note">لا شيء.</li>}</ul>
    <h2>طلبات مكافأة «أحِل واكسب»</h2>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>المستخدم</th><th>الاختيار</th><th>الحالة</th><th /></tr></thead><tbody>
      {claims.map((c) => <tr key={c.id}><td className="num">{c.id}</td><td dir="ltr">{c.email}</td><td>{c.choice === "cvd" ? "توزيع سيرة" : "شهر AutoPilot"}</td><td>{c.status}{c.coupon && <b dir="ltr"> {c.coupon}</b>}</td><td>{c.status === "pending" && <form action={claimAction} className="inl"><input type="hidden" name="id" value={c.id} /><button name="act" value="approve" className="btn xs clay">موافقة (كوبون 100%)</button><button name="act" value="reject" className="btn xs ghost">رفض</button></form>}</td></tr>)}
    </tbody></table></div></>);
}
