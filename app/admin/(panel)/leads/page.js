import { q } from "@/lib/db";
import { leadStatus } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const rows = await q("SELECT * FROM leads WHERE kind<>'coupon' ORDER BY id DESC LIMIT 300");
  return (<><h1>الرسائل والطلبات الواردة</h1>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>التاريخ</th><th>النوع</th><th>العميل</th><th>التفاصيل</th><th>الحالة</th></tr></thead><tbody>
      {rows.map((l) => <tr key={l.id}><td>{new Date(l.created_at).toLocaleDateString("en-GB")}</td><td>{l.kind}</td><td dir="ltr">{l.name}<br />{l.email}<br />{l.phone}</td><td style={{ maxWidth: 380, whiteSpace: "pre-wrap" }}>{l.data?.service ? `[${l.data.service}] ` : ""}{l.data?.message}{l.data?.file_id && <a href={`/api/files/${l.data.file_id}`} style={{ color: "var(--blue)", display: "block" }}>ملف مرفق</a>}</td>
        <td><form action={leadStatus} className="inl"><input type="hidden" name="id" value={l.id} /><select name="status" defaultValue={l.status}>{["new", "contacted", "closed"].map((s) => <option key={s}>{s}</option>)}</select><button className="btn xs ghost">حفظ</button></form></td></tr>)}
    </tbody></table></div></>);
}
