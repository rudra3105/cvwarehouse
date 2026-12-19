import { q } from "@/lib/db";
import { productSave } from "@/lib/admin-actions";
import { PageHead, Card, Icon } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Packages" };
const Row = ({ p = {}, add }) => (
  <form action={productSave} style={{ display: "grid", gridTemplateColumns: "150px minmax(160px,1.4fr) 100px 130px 110px minmax(140px,1.4fr) 70px 70px auto", gap: 8, alignItems: "center", padding: "10px 16px", borderBottom: "1px solid #EEF2F6", minWidth: 1050 }}>
    <input type="text" name="sku" defaultValue={p.sku} placeholder="sku" readOnly={!!p.sku} dir="ltr" required /><input type="text" name="name" defaultValue={p.name} placeholder="Name" className="rtl" required />
    <input type="number" name="price" step="0.01" defaultValue={p.price_aed} placeholder="AED" dir="ltr" required /><select name="kind" defaultValue={p.kind || "service"}>{["service", "autopilot", "hr_search", "hr_open", "job_featured"].map((k) => <option key={k}>{k}</option>)}</select>
    <select name="intake" defaultValue={p.intake || "none"}>{["none", "cv", "brief", "campaign"].map((k) => <option key={k}>{k}</option>)}</select><input type="text" name="descr" defaultValue={p.descr} placeholder="Description" className="rtl" />
    <input type="number" name="sort" defaultValue={p.sort || 100} /><label className="ck"><input type="checkbox" name="active" defaultChecked={p.active ?? true} />On</label><button className={"bt sm " + (add ? "g" : "o")}>{add ? <><Icon n="plus" s={14} />Add</> : "Save"}</button></form>);
export default async function Page() {
  const rows = await q("SELECT * FROM products ORDER BY sort, sku");
  return (<>
    <PageHead title="Packages" sub="Prices are in AED and update instantly on the pricing and checkout pages. “kind” decides what the customer receives after paying (autopilot → campaign, hr_* → access/credits, job_featured → featured job)." />
    <Card flush title="Add a package"><div className="ax-tw"><Row add /></div></Card>
    <Card flush title={`${rows.length} packages`}><div className="ax-tw"><div style={{ display: "grid", gridTemplateColumns: "150px minmax(160px,1.4fr) 100px 130px 110px minmax(140px,1.4fr) 70px 70px auto", gap: 8, padding: "10px 16px", background: "#FAFBFD", borderBottom: "1px solid #E3E9F0", fontSize: 12, textTransform: "uppercase", letterSpacing: ".05em", color: "#64748B", fontWeight: 600, minWidth: 1050 }}><span>SKU</span><span>Name</span><span>Price</span><span>Kind</span><span>Intake</span><span>Description</span><span>Sort</span><span>Active</span><span /></div>
      {rows.map((p) => <Row key={p.sku} p={{ ...p, price_aed: Number(p.price_aed) }} />)}</div></Card></>);
}
