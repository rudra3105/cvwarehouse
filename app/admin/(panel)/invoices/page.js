import { q } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { PageHead, Card, Empty, money, fmtDate } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Invoices" };
export default async function Page({ searchParams: s }) {
  const prefix = await getSetting("invoice_prefix", "INV-"); const p = [], w = ["status='paid'"]; if (s.q) { p.push(`%${s.q}%`); w.push(`(email ILIKE $1 OR name ILIKE $1 OR title ILIKE $1)`); }
  const rows = await q(`SELECT * FROM orders WHERE ${w.join(" AND ")} ORDER BY id DESC LIMIT 300`, p);
  const tot = rows.reduce((a, o) => a + Number(o.amount_aed) - Number(o.discount_aed), 0);
  return (<>
    <PageHead title="Invoices" sub="An invoice is generated for every paid order. Open it to print or save as PDF; customers can open theirs from their account." />
    <div className="ax-mini" style={{ marginBottom: 20 }}><div><b>{rows.length}</b><span>paid invoices</span></div><div><b>{money(tot)}</b><span>total billed</span></div></div>
    <Card flush><form className="ax-bar"><input type="search" name="q" placeholder="Search customer…" defaultValue={s.q || ""} /><button className="bt o">Search</button></form>
      {rows.length === 0 ? <Empty title="No paid orders yet" /> : <div className="ax-tw"><table><thead><tr><th>Invoice</th><th>Customer</th><th>Service</th><th>Date</th><th className="n">Total</th><th /></tr></thead><tbody>
        {rows.map((o) => <tr key={o.id}><td className="t" dir="ltr">{prefix}{String(o.id).padStart(5, "0")}</td><td dir="ltr"><span className="t">{o.name}</span><small>{o.email}</small></td><td className="rtl">{o.title}</td><td>{fmtDate(o.paid_at || o.created_at)}</td><td className="n">{money(Number(o.amount_aed) - Number(o.discount_aed), "AED")}</td><td style={{ textAlign: "right" }}><a className="bt o sm" href={`/invoice/${o.id}`} target="_blank">Open</a></td></tr>)}</tbody></table></div>}</Card></>);
}
