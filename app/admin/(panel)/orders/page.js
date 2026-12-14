import { q } from "@/lib/db";
import { orderUpdate, deliver } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
const B = { paid: "g", pending: "y", failed: "r", refunded: "r" };
export default async function Page({ searchParams: s }) {
  const st = ["paid", "pending", "failed", "refunded"].includes(s.status) ? s.status : null;
  const orders = await q(`SELECT * FROM orders ${st ? "WHERE status=$1" : ""} ORDER BY id DESC LIMIT 200`, st ? [st] : []);
  const files = orders.length ? await q("SELECT id,name,order_id,kind FROM files WHERE order_id = ANY($1::int[]) ORDER BY id", [orders.map((o) => o.id)]) : [];
  return (<>
    <h1>الطلبات</h1>
    <p className="inl">{[["", "الكل"], ["paid", "مدفوع"], ["pending", "بانتظار الدفع"], ["failed", "فشل"], ["refunded", "مسترد"]].map(([k, l]) => <a key={k} className="badge" href={`/admin/orders?status=${k}`}>{l}</a>)}</p>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>الطلب</th><th>العميل</th><th>المبلغ</th><th>الدفع</th><th>التنفيذ</th><th>إجراءات</th></tr></thead><tbody>
      {orders.map((o) => (<tr key={o.id}>
        <td className="num">{o.id}<br /><small>{new Date(o.created_at).toLocaleDateString("en-GB")}</small></td>
        <td>{o.title}<br /><small>{o.sku}{o.coupon ? ` · كوبون ${o.coupon}` : ""}{o.ref_code ? ` · إحالة ${o.ref_code}` : ""}</small>
          {Object.keys(o.intake || {}).length > 0 && <details><summary className="note">التفاصيل</summary><pre style={{ whiteSpace: "pre-wrap", fontSize: ".78rem" }}>{Object.entries(o.intake).filter(([k]) => k !== "cv_file").map(([k, v]) => `${k}: ${v}`).join("\n")}</pre></details>}
          {files.filter((f) => f.order_id === o.id).map((f) => <a key={f.id} href={`/api/files/${f.id}`} style={{ color: "var(--blue)", display: "block" }}>{f.kind === "cv" ? "السيرة: " : "ملف: "}{f.name}</a>)}</td>
        <td dir="ltr">{o.name}<br />{o.email}<br />{o.phone}</td>
        <td className="num">{Number(o.amount_aed) - Number(o.discount_aed)} AED</td>
        <td><span className={"badge " + (B[o.status] || "")}>{o.status}</span><br /><small>{o.provider}</small></td>
        <td><form action={orderUpdate} className="inl"><input type="hidden" name="id" value={o.id} /><select name="act" defaultValue={o.work_status}><option value="new">جديد</option><option value="in_progress">قيد التنفيذ</option><option value="delivered">تم التسليم</option></select><button className="btn xs ghost">حفظ</button></form></td>
        <td>
          <form action={orderUpdate} className="inl"><input type="hidden" name="id" value={o.id} />{o.status !== "paid" && <button className="btn xs clay" name="act" value="paid">تأكيد الدفع</button>}{o.status === "paid" && <button className="btn xs ghost" name="act" value="refunded">استرداد</button>}{o.status === "pending" && <button className="btn xs ghost" name="act" value="failed">إلغاء</button>}</form>
          <form action={deliver} className="inl" style={{ marginTop: 6 }}><input type="hidden" name="id" value={o.id} /><input type="file" name="file" required /><button className="btn xs">تسليم ملف</button></form>
          <form action={orderUpdate} className="inl" style={{ marginTop: 6 }}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="act" value="notes" /><input name="notes" defaultValue={o.notes} placeholder="ملاحظة داخلية" /><button className="btn xs ghost">حفظ</button></form>
        </td></tr>))}
    </tbody></table></div></>);
}
