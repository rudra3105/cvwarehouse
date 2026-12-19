import "../admin.css";
import Login from "@/components/admin/Login";
import { one } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin sign-in", robots: { index: false } };
export default async function Page() {
  const has = await one("SELECT 1 AS x FROM users WHERE role='admin'");
  return (<div className="ax ax-login" style={{ display: "grid" }} dir="ltr" lang="en"><div className="box">
    <div className="ax-brand" style={{ padding: 0, border: 0, margin: 0 }}><i>CV</i><span><b style={{ color: "#0F1B2A" }}>CV Warehouse</b><small style={{ color: "#64748B" }}>Admin panel</small></span></div>
    <h1>{has ? "Welcome back" : "Set up your admin account"}</h1><p>{has ? "Sign in to manage jobs, content, users and payments." : "No administrator exists yet. Create the first one now — this page locks itself afterwards."}</p>
    <Login setup={!has} /></div></div>);
}
