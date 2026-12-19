import { changePassword } from "@/lib/admin-actions2";
import { PageHead, Card, Icon } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Change Password" };
export default function Page({ searchParams: s }) {
  return (<>
    <PageHead title="Change Password" sub="Use at least 8 characters. You stay signed in on this device." />
    {s.saved && <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Password updated.</div>}
    {s.err && <div className="ax-warn" style={{ background: "#FDE5E2", borderColor: "#F0C4C0", color: "#7a1d15" }}>{s.err}</div>}
    <Card><form action={changePassword} className="ax-form" style={{ maxWidth: 640 }}>
      <div className="ax-f full"><label>Current password</label><input type="password" name="current" required autoComplete="current-password" /></div>
      <div className="ax-f"><label>New password</label><input type="password" name="new" required minLength={8} autoComplete="new-password" /></div>
      <div className="ax-f"><label>Repeat new password</label><input type="password" name="again" required minLength={8} autoComplete="new-password" /></div>
      <div className="ax-f full"><div><button className="bt g"><Icon n="key" s={16} />Update password</button></div></div>
    </form></Card></>);
}
