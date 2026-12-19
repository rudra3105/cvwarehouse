import { q } from "@/lib/db";
import { testimonialSave } from "@/lib/admin-actions";
import { PageHead, Card, Badge, Empty, Icon } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Testimonials" };
export default async function Page() {
  const rows = await q("SELECT * FROM testimonials ORDER BY id DESC");
  return (<>
    <PageHead title="Testimonials" sub="Only add real feedback, with the customer's permission. Shown on the home page." />
    <Card title="Add testimonial"><form action={testimonialSave} className="ax-form"><input type="hidden" name="act" value="add" /><div className="ax-f"><label>Name</label><input type="text" name="name" required className="rtl" /></div><div className="ax-f"><label>Role / company</label><input type="text" name="role" className="rtl" /></div><div className="ax-f full"><label>Text</label><textarea name="body" required className="rtl" /></div><div className="ax-f full"><div><button className="bt g"><Icon n="plus" s={16} />Add</button></div></div></form></Card>
    <Card flush>{rows.length === 0 ? <Empty title="No testimonials yet" /> : <ul className="ax-list" style={{ padding: "0 20px" }}>{rows.map((t) => <li key={t.id}><div className="rtl"><p>{t.body}</p><small>{t.name}{t.role && ` — ${t.role}`}</small></div><form action={testimonialSave} className="row-a"><input type="hidden" name="id" value={t.id} />{!t.active && <Badge t="hidden" c="y" />}<button name="act" value="toggle" className="bt o sm">{t.active ? "Hide" : "Show"}</button><Confirm name="act" value="delete" msg="Delete?"><Icon n="trash" s={14} /></Confirm></form></li>)}</ul>}</Card></>);
}
