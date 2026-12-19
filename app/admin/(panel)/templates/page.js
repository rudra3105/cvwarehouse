import { q } from "@/lib/db";
import { templateSave, templateToggle } from "@/lib/admin-actions";
import { PageHead, Card, Badge, Icon } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Resume Templates" };
export default async function Page() {
  const rows = await q("SELECT t.*, p.price_aed FROM templates t LEFT JOIN products p ON p.sku=t.sku ORDER BY tier DESC, id");
  return (<>
    <PageHead title="Resume Templates" sub="24 free Word templates are generated automatically. Add a paid template by uploading a .docx (or leave the file empty to generate it from a layout) and set its price." />
    <Card title="Add a premium template"><form action={templateSave} className="ax-form" style={{ gridTemplateColumns: "repeat(auto-fit,minmax(180px,1fr))" }}>
      <div className="ax-f"><label>Name</label><input type="text" name="name" required /></div><div className="ax-f"><label>Price (AED)</label><input type="number" name="price" required /></div><div className="ax-f"><label>Accent colour (HEX)</label><input type="text" name="color" dir="ltr" placeholder="0878B8" /></div>
      <div className="ax-f"><label>Layout</label><select name="layout"><option value="0">Top band</option><option value="1">Side column</option><option value="2">Side line</option><option value="3">Classic</option></select></div>
      <div className="ax-f"><label>File (optional)</label><input type="file" name="file" accept=".doc,.docx,.pdf,.zip" /></div><div className="ax-f"><label>&nbsp;</label><div><button className="bt g"><Icon n="plus" s={16} />Add</button></div></div></form></Card>
    <Card flush><div className="ax-tw"><table><thead><tr><th>Template</th><th>Tier</th><th className="n">Price</th><th>Visible</th><th /></tr></thead><tbody>
      {rows.map((t) => <tr key={t.slug}><td dir="ltr" className="t">{t.name}</td><td><Badge t={t.tier} c={t.tier === "free" ? "g" : "y"} /></td><td className="n">{t.price_aed ?? "—"}</td><td>{t.active ? "yes" : "hidden"}</td><td><form action={templateToggle} style={{ textAlign: "right" }}><input type="hidden" name="slug" value={t.slug} /><button className="bt o sm">{t.active ? "Hide" : "Show"}</button></form></td></tr>)}</tbody></table></div></Card></>);
}
