import { q } from "@/lib/db";
import { leadOp } from "@/lib/admin-actions2";
import { PageHead, Card, Status, Empty, ago, fmtDate } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Messages" };
export default async function Page({ searchParams: s }) {
  const st = ["new", "contacted", "closed"].includes(s.status) ? s.status : null;
  const rows = await q(`SELECT * FROM leads WHERE kind<>'coupon' ${st ? "AND status=$1" : ""} ORDER BY id DESC LIMIT 300`, st ? [st] : []);
  return (<>
    <PageHead title="Messages" sub="Contact-form messages, service enquiries and CV submissions from the website." />
    <div className="ax-tabs">{[["", "All"], ["new", "New"], ["contacted", "Contacted"], ["closed", "Closed"]].map(([k, l]) => <a key={k} href={`/admin/messages${k ? "?status=" + k : ""}`} className={(s.status || "") === k ? "on" : ""}>{l}</a>)}</div>
    <Card flush>
      {rows.length === 0 ? <Empty title="No messages" /> : <div className="ax-tw"><table><thead><tr><th>From</th><th>Type</th><th>Message</th><th>Received</th><th>Status</th><th /></tr></thead><tbody>
        {rows.map((l) => <tr key={l.id}><td><span className="t">{l.name || "—"}</span><small dir="ltr">{l.email}</small><small dir="ltr">{l.phone}</small></td><td><span className="bg b">{l.kind}</span></td>
          <td style={{ maxWidth: 420, whiteSpace: "pre-wrap" }} className="rtl">{l.data?.service ? `[${l.data.service}] ` : ""}{l.data?.message}{l.data?.file_id && <a href={`/api/files/${l.data.file_id}`} style={{ color: "#0878B8", display: "block", fontWeight: 600 }}>Attached file</a>}</td>
          <td><small>{fmtDate(l.created_at, true)}<br />{ago(l.created_at)}</small></td><td><Status s={l.status} /></td>
          <td><form action={leadOp} className="row-a" style={{ justifyContent: "flex-end" }}><input type="hidden" name="id" value={l.id} />{l.email && <a className="bt o sm" href={`mailto:${l.email}`}>Reply</a>}{l.status !== "contacted" && <button name="status" value="contacted" className="bt sm">Contacted</button>}{l.status !== "closed" && <button name="status" value="closed" className="bt g sm">Close</button>}<Confirm name="op" value="delete" msg="Delete this message?">Delete</Confirm></form></td></tr>)}
      </tbody></table></div>}
    </Card></>);
}
