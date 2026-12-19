import Link from "next/link";
import { notFound } from "next/navigation";
import { q, one } from "@/lib/db";
import { MODS } from "@/lib/cms";
import { cmsSave, cmsDelete, cmsToggle, cmsStatus } from "@/lib/cms-actions";
import { feedImport } from "@/lib/admin-actions2";
import { PageHead, Card, Badge, Status, Empty, Icon, fmtDate } from "@/components/admin/ui";
import { Confirm, Toggle } from "@/components/admin/client";
import { Field } from "@/components/admin/forms";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) { return { title: MODS[params.mod]?.title || "Admin" }; }
const Cell = ({ m, c, r }) => {
  const [k, , kind] = c, v = r[k];
  if (kind === "bool") return <Toggle on={v} action={cmsToggle} fields={{ mod: m.key, col: k, id: r.id }} />;
  if (kind === "status") return m.fields.some((f) => f.n === "status" && f.opts?.length > 2) ? <form action={cmsStatus} className="row-a"><input type="hidden" name="mod" value={m.key} /><input type="hidden" name="id" value={r.id} />{["approved", "rejected"].filter((s) => s !== v).map((s) => <button key={s} name="status" value={s} className={"bt sm " + (s === "approved" ? "g" : "d")}>{s === "approved" ? "Approve" : "Reject"}</button>)}<Status s={v} /></form> : <Status s={v} />;
  if (kind === "date") return fmtDate(v);
  if (kind === "num") return <span style={{ fontFeatureSettings: '"tnum"' }}>{v ?? 0}</span>;
  if (kind === "image") return v ? <img className="ax-thumb" src={v} alt="" /> : <span className="ax-thumb" style={{ display: "block" }} />;
  if (kind === "badge") return <Badge t={v} c="b" />;
  if (kind === "stars") return <span style={{ color: "#E0A01E", letterSpacing: 1 }}>{"★".repeat(v)}{"☆".repeat(5 - v)}</span>;
  if (kind === "title") return <span className="t rtl">{v}</span>;
  return <span className="rtl" title={String(v ?? "")}>{String(v ?? "—").slice(0, 70)}</span>;
};
export default async function Page({ params, searchParams: s }) {
  const m = MODS[params.mod]; if (!m) notFound(); m.key = params.mod;
  const editing = s.edit ? await one(`SELECT * FROM ${m.table} WHERE id=$1`, [Number(s.edit)]) : null;
  const showForm = !m.noEdit && (s.new || editing);
  const where = [], p = [];
  if (m.where) { p.push(m.whereVal); where.push(`${m.where}=$${p.length}`); }
  if (s.q && m.search) { p.push(`%${s.q}%`); where.push("(" + m.search.map((c) => `${c} ILIKE $${p.length}`).join(" OR ") + ")"); }
  const rows = await q(`SELECT * FROM ${m.table} ${where.length ? "WHERE " + where.join(" AND ") : ""} ORDER BY ${m.order} LIMIT 300`, p);
  const idCol = m.cols.find((c) => c[2] === "title") || m.cols[0];
  return (<>
    <PageHead title={m.title} sub={m.sub}>{!m.noNew && !showForm && <Link href={`/admin/m/${params.mod}?new=1`} className="bt"><Icon n="plus" s={16} />Add new</Link>}</PageHead>
    {s.saved && <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Saved. Changes are live on the website.</div>}
    {s.deleted && <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Deleted.</div>}
    {showForm && (
      <Card title={editing ? `Edit #${editing.id}` : "Add new"} actions={<Link href={`/admin/m/${params.mod}`} className="bt o sm">Cancel</Link>}>
        <form action={cmsSave} className="ax-form">
          <input type="hidden" name="mod" value={params.mod} />{editing && <input type="hidden" name="id" value={editing.id} />}
          {await Promise.all(m.fields.map((f) => <Field key={f.n} f={f} v={editing ? editing[f.n] : undefined} />))}
          <div className="ax-f full"><div className="row-a"><button className="bt g"><Icon n="check" s={16} />{editing ? "Save changes" : "Create"}</button><Link href={`/admin/m/${params.mod}`} className="bt o">Cancel</Link></div></div>
        </form>
      </Card>)}
    <Card flush title={`${rows.length} ${rows.length === 1 ? "record" : "records"}`}>
      {m.search && <form className="ax-bar"><input type="search" name="q" placeholder="Search…" defaultValue={s.q || ""} /><button className="bt o">Search</button>{s.q && <Link className="bt o" href={`/admin/m/${params.mod}`}>Clear</Link>}</form>}
      {rows.length === 0 ? <Empty title="No records yet" sub={m.noNew ? "They will appear here automatically." : "Use “Add new” to create the first one."} /> :
        <div className="ax-tw"><table><thead><tr>{m.cols.map((c) => <th key={c[0]}>{c[1]}</th>)}<th /></tr></thead><tbody>
          {rows.map((r) => (<tr key={r.id}>{m.cols.map((c) => <td key={c[0]}><Cell m={m} c={c} r={r} /></td>)}
            <td><div className="row-a" style={{ justifyContent: "flex-end" }}>
              {m.rowAction === "feed" && <form action={feedImport}><input type="hidden" name="id" value={r.id} /><button className="bt g sm">Import now</button></form>}
              {m.where === "type" && <a className="bt o sm" href={`/${m.whereVal}/${r.slug}`} target="_blank">View</a>}
              {!m.noEdit && <Link className="bt o sm" href={`/admin/m/${params.mod}?edit=${r.id}`}><Icon n="edit" s={14} />Edit</Link>}
              <form action={cmsDelete}><input type="hidden" name="mod" value={params.mod} /><input type="hidden" name="id" value={r.id} /><Confirm msg="Delete this record permanently?"><Icon n="trash" s={14} /></Confirm></form>
            </div></td></tr>))}
        </tbody></table></div>}
    </Card>
  </>);
}
