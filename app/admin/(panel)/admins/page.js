import { q } from "@/lib/db";
import { adminSave, adminOp } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Badge, Icon, ago } from "@/components/admin/ui";
import { Confirm, AutoSubmit } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Administrators" };
export default async function Page({ searchParams: s }) {
  const [admins, groups] = await Promise.all([q("SELECT u.*, g.name AS gname FROM users u LEFT JOIN groups g ON g.id=u.admin_group WHERE u.role='admin' ORDER BY u.id"), q("SELECT id,name FROM groups ORDER BY name")]);
  return (<>
    <PageHead title="Administrators" sub="People who can sign in to this panel. Assign a group to limit what they can see." /><Saved s={s} />
    <Card title="Add or update an administrator" sub="Use an existing user's e-mail to promote them."><form action={adminSave} className="ax-form">
      <div className="ax-f"><label>E-mail</label><input type="email" name="email" required dir="ltr" /></div><div className="ax-f"><label>Name</label><input type="text" name="name" /></div>
      <div className="ax-f"><label>Password</label><input type="password" name="password" minLength={8} autoComplete="new-password" placeholder="8+ characters (required for new admins)" /></div>
      <div className="ax-f"><label>Group</label><select name="group"><option value="">Full access (super admin)</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</select></div>
      <div className="ax-f full"><div><button className="bt g"><Icon n="plus" s={16} />Save administrator</button></div></div></form></Card>
    <Card flush title={`${admins.length} administrators`}><div className="ax-tw"><table><thead><tr><th>Administrator</th><th>Access</th><th>Status</th><th>Last sign-in</th><th /></tr></thead><tbody>
      {admins.map((a) => <tr key={a.id}><td><span className="t">{a.name}</span><small dir="ltr">{a.email}</small></td>
        <td><form action={adminOp}><input type="hidden" name="id" value={a.id} /><input type="hidden" name="op" value="group" /><AutoSubmit name="group" defaultValue={a.admin_group || ""} style={{ minWidth: 190 }}><option value="">Full access</option>{groups.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}</AutoSubmit></form></td>
        <td>{a.active ? <Badge t="active" c="g" /> : <Badge t="suspended" c="r" />}</td><td><small>{ago(a.last_login)}</small></td>
        <td><form action={adminOp} className="row-a" style={{ justifyContent: "flex-end" }}><input type="hidden" name="id" value={a.id} /><button name="op" value="toggle" className="bt o sm">{a.active ? "Suspend" : "Activate"}</button><Confirm name="op" value="demote" msg="Remove admin rights from this user?">Remove admin</Confirm></form></td></tr>)}</tbody></table></div></Card></>);
}
