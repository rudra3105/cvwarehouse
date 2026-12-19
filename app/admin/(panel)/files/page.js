import { q, one } from "@/lib/db";
import { fileDelete } from "@/lib/admin-actions2";
import { PageHead, Card, Empty, Badge, Icon, fmtDate } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Uploaded Files" };
const kb = (n) => (n > 1048576 ? (n / 1048576).toFixed(1) + " MB" : Math.max(1, Math.round(n / 1024)) + " KB");
export default async function Page({ searchParams: s }) {
  const kinds = (await q("SELECT kind, COUNT(*)::int n, COALESCE(SUM(size),0)::bigint sz FROM files GROUP BY kind ORDER BY n DESC"));
  const p = [], w = []; if (s.kind) { p.push(s.kind); w.push(`f.kind=$${p.length}`); }
  const rows = await q(`SELECT f.id,f.name,f.mime,f.size,f.kind,f.created_at,f.order_id,u.email FROM files f LEFT JOIN users u ON u.id=f.owner_id ${w.length ? "WHERE " + w.join(" AND ") : ""} ORDER BY f.id DESC LIMIT 300`, p);
  return (<>
    <PageHead title="Uploaded Files" sub="CVs, deliverables, resume templates and images uploaded through the site or this panel." />
    <div className="ax-tabs"><a href="/admin/files" className={!s.kind ? "on" : ""}>All</a>{kinds.map((k) => <a key={k.kind} href={`/admin/files?kind=${k.kind}`} className={s.kind === k.kind ? "on" : ""}>{k.kind} <small style={{ opacity: .7 }}>({k.n} · {kb(Number(k.sz))})</small></a>)}</div>
    <Card flush>{rows.length === 0 ? <Empty title="No files" /> : <div className="ax-tw"><table><thead><tr><th>File</th><th>Type</th><th>Owner</th><th className="n">Size</th><th>Uploaded</th><th /></tr></thead><tbody>
      {rows.map((f) => <tr key={f.id}><td><span className="t" dir="ltr">{f.mime.startsWith("image/") && <img className="ax-thumb" style={{ width: 28, height: 28, marginRight: 8, verticalAlign: "middle" }} src={`/api/files/${f.id}`} alt="" />}{f.name}</span>{f.order_id && <small>order #{f.order_id}</small>}</td><td><Badge t={f.kind} c="b" /></td><td dir="ltr">{f.email || "—"}</td><td className="n">{kb(f.size)}</td><td><small>{fmtDate(f.created_at, true)}</small></td>
        <td><form action={fileDelete} className="row-a" style={{ justifyContent: "flex-end" }}><input type="hidden" name="id" value={f.id} /><a className="bt o sm" href={`/api/files/${f.id}`}>Download</a><Confirm msg="Delete this file permanently?"><Icon n="trash" s={14} /></Confirm></form></td></tr>)}
    </tbody></table></div>}</Card></>);
}
