import { q } from "@/lib/db";
import { orderUpdate, deliver } from "@/lib/admin-actions";
import { PageHead, Card, Status, Empty, money, fmtDate, Icon } from "@/components/admin/ui";
import { AutoSubmit } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Orders & Payments" };
export default async function Page({ searchParams: s }) {
  const st = ["paid", "pending", "failed", "refunded"].includes(s.status) ? s.status : null; const p = [], w = [];
  if (st) { p.push(st); w.push(`status=$${p.length}`); } if (s.q) { p.push(`%${s.q}%`); w.push(`(email ILIKE $${p.length} OR title ILIKE $${p.length} OR name ILIKE $${p.length})`); }
  const orders = await q(`SELECT * FROM orders ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY id DESC LIMIT 200`, p);
  const cnt = Object.fromEntries((await q("SELECT status, COUNT(*)::int n FROM orders GROUP BY status")).map((r) => [r.status, r.n]));
  const files = orders.length ? await q("SELECT id,name,order_id,kind FROM files WHERE order_id = ANY($1::int[]) ORDER BY id", [orders.map((o) => o.id)]) : [];
  const title = st === "pending" ? "Approve Payments" : st === "paid" ? "Payments Archive" : "All Orders";
  return (<>
    <PageHead title={title} sub={st === "pending" ? "Unpaid orders. Manual/bank-transfer payments stay here until you confirm them." : "Every order, payment status and fulfilment. Deliver files straight to the customer's account."} />
    <div className="ax-tabs">{[["", "All"], ["pending", "Pending"], ["paid", "Paid"], ["failed", "Failed"], ["refunded", "Refunded"]].map(([k, l]) => <a key={k} className={(s.status || "") === k ? "on" : ""} href={`/admin/orders${k ? "?status=" + k : ""}`}>{l} <small style={{ opacity: .7 }}>({k ? cnt[k] || 0 : Object.values(cnt).reduce((a, b) => a + b, 0)})</small></a>)}</div>
    <Card flush><form className="ax-bar">{st && <input type="hidden" name="status" value={st} />}<input type="search" name="q" placeholder="Search customer or service…" defaultValue={s.q || ""} /><button className="bt o">Search</button></form>
      {orders.length === 0 ? <Empty title="No orders" /> : <div className="ax-tw"><table><thead><tr><th>Order</th><th>Customer</th><th className="n">Amount</th><th>Payment</th><th>Fulfilment</th><th>Actions</th></tr></thead><tbody>
        {orders.map((o) => (<tr key={o.id} style={{ verticalAlign: "top" }}>
          <td style={{ minWidth: 230 }}><span className="t rtl">#{o.id} · {o.title}</span><small>{fmtDate(o.created_at, true)} · {o.sku}{o.coupon ? ` · coupon ${o.coupon}` : ""}{o.ref_code ? ` · ref ${o.ref_code}` : ""}</small>
            {Object.keys(o.intake || {}).length > 0 && <details><summary style={{ cursor: "pointer", color: "#0878B8", fontSize: 12.5 }}>Order details</summary><pre style={{ whiteSpace: "pre-wrap", fontSize: 12, margin: "6px 0" }} className="rtl">{Object.entries(o.intake).filter(([k]) => k !== "cv_file").map(([k, v]) => `${k}: ${v}`).join("\n")}</pre></details>}
            {files.filter((f) => f.order_id === o.id).map((f) => <a key={f.id} href={`/api/files/${f.id}`} style={{ color: "#0878B8", display: "block", fontSize: 12.5, fontWeight: 600 }}>{f.kind === "cv" ? "CV: " : "File: "}{f.name}</a>)}</td>
          <td dir="ltr"><span className="t">{o.name}</span><small>{o.email}</small><small>{o.phone}</small></td><td className="n">{money(Number(o.amount_aed) - Number(o.discount_aed), "AED")}</td>
          <td><Status s={o.status} /><small>{o.provider}</small></td>
          <td><form action={orderUpdate}><input type="hidden" name="id" value={o.id} /><AutoSubmit name="act" defaultValue={o.work_status}><option value="new">New</option><option value="in_progress">In progress</option><option value="delivered">Delivered</option></AutoSubmit></form></td>
          <td style={{ minWidth: 260 }}>
            <form action={orderUpdate} className="row-a"><input type="hidden" name="id" value={o.id} />{o.status !== "paid" && <button className="bt g sm" name="act" value="paid"><Icon n="check" s={14} />Mark paid</button>}{o.status === "paid" && <><button className="bt o sm" name="act" value="refunded">Refund</button><a className="bt o sm" href={`/invoice/${o.id}`} target="_blank">Invoice</a></>}{o.status === "pending" && <button className="bt o sm" name="act" value="failed">Cancel</button>}</form>
            <form action={deliver} className="row-a" style={{ marginTop: 6 }}><input type="hidden" name="id" value={o.id} /><input type="file" name="file" required style={{ maxWidth: 160, fontSize: 12 }} /><button className="bt sm">Deliver</button></form>
            <form action={orderUpdate} className="row-a" style={{ marginTop: 6 }}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="act" value="notes" /><input type="text" name="notes" defaultValue={o.notes} placeholder="Internal note" style={{ minHeight: 32, maxWidth: 190 }} className="rtl" /><button className="bt o sm">Save</button></form></td></tr>))}
      </tbody></table></div>}</Card></>);
}
