import { Suspense } from "react";
import { headers } from "next/headers";
import Link from "next/link";
import "../admin.css";
import { requireAdmin, adminPerms } from "@/lib/auth";
import { dbKind, one } from "@/lib/db";
import { NAV } from "@/lib/nav";
import { Sidebar, Burger, NavCloser, UserMenu } from "@/components/admin/client";
import { Icon } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Admin panel", robots: { index: false, follow: false } };
export default async function Layout({ children }) {
  const u = await requireAdmin();
  const perms = await adminPerms(u);
  const [kind, unread] = await Promise.all([dbKind(), one("SELECT COUNT(*)::int AS n FROM leads WHERE status='new'")]);
  const path = headers().get("x-pathname") || "/admin";
  let crumb = ["Home", "Dashboard"];
  for (const g of NAV) for (const [h, l] of g.items) if (h.split("?")[0] === path) crumb = [g.label, l];
  if (path.startsWith("/admin/m/")) { const f = NAV.flatMap((g) => g.items.map((i) => [g.label, ...i])).find((x) => x[1] === path); if (f) crumb = [f[0], f[2]]; }
  return (
    <div className="ax" dir="ltr" lang="en">
      <Suspense fallback={<aside className="ax-side" />}><Sidebar nav={NAV} perms={perms ? [...perms] : null} /></Suspense>
      <div className="ax-wrap">
        <header className="ax-top">
          <Burger />
          <div className="ax-crumb"><Link href="/admin" style={{ textDecoration: "none" }}>Home</Link><span>/</span>{crumb[0] !== "Home" && <><span style={{ opacity: 1 }}>{crumb[0]}</span><span>/</span></>}<b>{crumb[1]}</b></div>
          <div className="ax-tools">
            <Link href="/admin/messages" className="ax-tl"><Icon n="mail" /><span className="lb">Messages</span>{unread.n > 0 && <span className="ax-dot">{unread.n}</span>}</Link>
            <a href="/" target="_blank" rel="noopener" className="ax-tl"><Icon n="external" /><span className="lb">Open the main site</span></a>
            <UserMenu name={u.name} email={u.email} />
          </div>
        </header>
        <main className="ax-main">
          {kind !== "postgres" && <div className="ax-warn"><b>Heads-up:</b> a permanent database isn&apos;t connected yet, so data is {kind === "memory" ? "lost whenever the server restarts" : "stored locally only"}. On Vercel: Storage → Create → Neon (one click), then redeploy.</div>}
          {children}
        </main>
      </div>
      <NavCloser />
    </div>
  );
}
