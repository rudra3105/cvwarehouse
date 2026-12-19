import { q, one } from "@/lib/db";
import { newsletterSend } from "@/lib/admin-actions2";
import { mailEnabled } from "@/lib/mail";
import { PageHead, Card, Empty, Icon, fmtDate } from "@/components/admin/ui";
import { RichEditor, Confirm } from "@/components/admin/client";
import Link from "next/link";
export const dynamic = "force-dynamic";
export const metadata = { title: "Newsletter" };
export default async function Page({ searchParams: s }) {
  const [n, hist, mail] = await Promise.all([one("SELECT COUNT(*) FILTER (WHERE active)::int AS a, COUNT(*)::int AS t FROM subscribers"), q("SELECT id,subject,sent,sent_at FROM newsletters ORDER BY id DESC LIMIT 20"), mailEnabled()]);
  return (<>
    <PageHead title="Newsletter" sub="Visitors subscribe from the footer form. Compose and send to all active subscribers (up to 500 per send)."><Link href="/admin/m/subscribers" className="bt o">Manage subscribers</Link></PageHead>
    {s.sent !== undefined && <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Sent to {s.sent} subscriber(s).</div>}
    {s.err && <div className="ax-warn" style={{ background: "#FDE5E2", borderColor: "#F0C4C0", color: "#7a1d15" }}>{s.err}</div>}
    {!mail && <div className="ax-warn">E-mail isn&apos;t connected. Paste a Resend API key in <Link href="/admin/settings" style={{ color: "#0878B8", fontWeight: 600 }}>Configuration Options</Link> to enable sending.</div>}
    <div className="ax-mini" style={{ marginBottom: 20 }}><div><b>{n.a}</b><span>active subscribers</span></div><div><b>{n.t - n.a}</b><span>unsubscribed</span></div></div>
    <Card title="Compose"><form action={newsletterSend} className="ax-form"><div className="ax-f full"><label>Subject</label><input type="text" name="subject" required className="rtl" /></div><div className="ax-f full"><label>Message</label><RichEditor name="body" /></div>
      <div className="ax-f full"><Confirm className="bt g" msg={`Send this newsletter to ${n.a} subscriber(s) now?`}><Icon n="mail" s={16} />Send to {n.a} subscriber(s)</Confirm></div></form></Card>
    <Card flush title="Sent history">{hist.length === 0 ? <Empty title="Nothing sent yet" /> : <div className="ax-tw"><table><thead><tr><th>Subject</th><th className="n">Delivered</th><th>Date</th></tr></thead><tbody>{hist.map((h) => <tr key={h.id}><td className="rtl t">{h.subject}</td><td className="n">{h.sent}</td><td>{fmtDate(h.sent_at, true)}</td></tr>)}</tbody></table></div>}</Card></>);
}
