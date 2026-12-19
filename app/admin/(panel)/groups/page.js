import { q } from "@/lib/db";
import { NAV } from "@/lib/nav";
import { groupSave, groupDelete } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Icon } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "User Groups & Permissions" };
const Form = ({ g }) => (<form action={groupSave} className="ax-form" style={{ borderBottom: g ? "none" : undefined }}><input type="hidden" name="id" value={g?.id || ""} />
  <div className="ax-f full"><label>Group name</label><input type="text" name="name" defaultValue={g?.name || ""} required placeholder="e.g. Content editor" /></div>
  <div className="ax-f full"><label>Can access</label><div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(190px,1fr))", gap: 10 }}>{NAV.filter((n) => n.id !== "home").map((n) => <label key={n.id} className="ck" style={{ background: "#F7F9FC", border: "1px solid #E3E9F0", padding: "9px 12px", borderRadius: 10 }}><input type="checkbox" name={"p_" + n.id} defaultChecked={(g?.perms || []).includes(n.id)} />{n.label}</label>)}</div><small>Everyone can see the Dashboard. Sections not ticked are hidden and blocked.</small></div>
  <div className="ax-f full"><div className="row-a"><button className="bt g"><Icon n="check" s={16} />{g ? "Save group" : "Create group"}</button></div></div></form>);
export default async function Page({ searchParams: s }) {
  const groups = await q("SELECT g.*, (SELECT COUNT(*)::int FROM users u WHERE u.admin_group=g.id) AS members FROM groups g ORDER BY id");
  return (<>
    <PageHead title="User Groups & Permissions" sub="Control which sections each administrator can open. An administrator with no group has full access." /><Saved s={s} />
    <Card title="New group"><Form /></Card>
    {groups.map((g) => <Card key={g.id} title={g.name} sub={`${g.members} administrator${g.members === 1 ? "" : "s"}`} actions={<form action={groupDelete}><input type="hidden" name="id" value={g.id} /><Confirm msg="Delete this group? Its members become full administrators — reassign them first if unsure.">Delete</Confirm></form>}><Form g={g} /></Card>)}</>);
}
