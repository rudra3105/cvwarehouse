import { q } from "@/lib/db";
import { campaignAction } from "@/lib/admin-actions";
export const dynamic = "force-dynamic";
export default async function Page() {
  const camps = await q("SELECT c.*, o.title, u.email, u.name FROM campaigns c LEFT JOIN orders o ON o.id=c.order_id LEFT JOIN users u ON u.id=c.user_id ORDER BY (c.status='pending') DESC, c.id DESC LIMIT 100");
  const logs = camps.length ? await q("SELECT campaign_id, COUNT(*)::int AS n FROM campaign_logs GROUP BY campaign_id") : [];
  return (<><h1>حملات AutoPilot</h1><p className="note">تُنشأ الحملة تلقائياً بعد دفع باقة AutoPilot. سجّل الطلبات المرسلة يدوياً أو استوردها من ملف CSV (الأعمدة: company,title,method,status) أو صدّرها من محرّكك، فتظهر للعميل في حسابه.</p>
    {camps.map((c) => (<div className="doc" key={c.id} style={{ border: "1px solid var(--line)", borderRadius: 12, padding: 16 }}>
      <p><b>#{c.id} {c.title}</b> — <span dir="ltr">{c.email}</span> ({c.name}) — طلبات مسجلة: {logs.find((l) => l.campaign_id === c.id)?.n || 0}</p>
      <pre style={{ whiteSpace: "pre-wrap", fontSize: ".82rem", background: "var(--bg)", padding: ".6rem", borderRadius: 8 }}>{Object.entries(c.data || {}).filter(([k]) => k !== "cv_file").map(([k, v]) => `${k}: ${v}`).join("\n") || "لا تفاصيل"}</pre>
      <form action={campaignAction} className="inl"><input type="hidden" name="id" value={c.id} /><input type="hidden" name="act" value="status" /><select name="status" defaultValue={c.status}>{["pending", "active", "paused", "finished"].map((s) => <option key={s}>{s}</option>)}</select><button className="btn xs ghost">حالة</button></form>
      <form action={campaignAction} className="inl" style={{ marginTop: 6 }}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="act" value="log" /><input name="company" placeholder="الجهة" required /><input name="title" placeholder="الوظيفة" required /><select name="method"><option>email</option><option>portal</option><option>extension</option></select><select name="lstatus"><option>sent</option><option>viewed</option><option>interview</option><option>rejected</option></select><button className="btn xs">تسجيل طلب</button></form>
      <form action={campaignAction} className="inl" style={{ marginTop: 6 }}><input type="hidden" name="id" value={c.id} /><input type="hidden" name="act" value="import" /><input type="file" name="file" accept=".csv" required /><button className="btn xs ghost">استيراد CSV</button></form></div>))}
    {!camps.length && <p className="note">لا حملات بعد.</p>}</>);
}
