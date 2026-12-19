import { getSetting } from "@/lib/settings";
import { appearanceSave } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Icon } from "@/components/admin/ui";
import { ImageInput } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Logo & Colors" };
export default async function Page({ searchParams: s }) {
  const [blue, green, logo, show] = await Promise.all([getSetting("color_blue", "#0878B8"), getSetting("color_green", "#088848"), getSetting("logo_url"), getSetting("show_logo", "0")]);
  return (<>
    <PageHead title="Logo & Colors" sub="Brand colours are applied to the whole public site instantly. The site uses a text wordmark unless you switch the logo on." />
    <Saved s={s} />
    <form action={appearanceSave}><div className="ax-grid ax-g2">
      <Card title="Brand colours"><div className="ax-form">
        <div className="ax-f"><label>Primary (blue)</label><div className="row-a"><input type="color" name="color_blue" defaultValue={blue} /><code dir="ltr">{blue}</code></div><small>Buttons, links, highlights</small></div>
        <div className="ax-f"><label>Accent (green)</label><div className="row-a"><input type="color" name="color_green" defaultValue={green} /><code dir="ltr">{green}</code></div><small>Call-to-action buttons, success states</small></div>
        <div className="ax-f full"><div style={{ display: "flex", gap: 10, flexWrap: "wrap", padding: 16, background: "#F7F9FC", borderRadius: 12, border: "1px solid #E3E9F0" }}><span style={{ background: blue, color: "#fff", padding: "10px 18px", borderRadius: 10, fontWeight: 600 }}>Primary button</span><span style={{ background: green, color: "#fff", padding: "10px 18px", borderRadius: 10, fontWeight: 600 }}>Accent button</span><span style={{ background: `linear-gradient(100deg,${blue},${green})`, color: "#fff", padding: "10px 18px", borderRadius: 10, fontWeight: 600 }}>Gradient</span></div><small>Preview uses the saved colours. Save to apply changes.</small></div>
      </div></Card>
      <Card title="Logo"><div className="ax-form">
        <div className="ax-f full"><label>Logo image (PNG/SVG, transparent background works best)</label><div className="ax-img">{logo ? <img src={logo} alt="" style={{ width: 120, height: 48, objectFit: "contain" }} /> : <span style={{ color: "#64748B" }}>No logo uploaded</span>}<input type="file" name="logo_file" accept="image/png,image/jpeg,image/webp,image/svg+xml" /></div></div>
        <div className="ax-f full"><label className="ck"><span className="sw"><input type="checkbox" name="show_logo" defaultChecked={show === "1"} /><i /></span>Show the logo in the website header instead of the text name</label></div>
        {logo && <div className="ax-f full"><label className="ck"><input type="checkbox" name="logo_clear" />Remove the current logo</label></div>}
      </div></Card></div>
      <button className="bt g"><Icon n="check" s={16} />Save appearance</button></form></>);
}
