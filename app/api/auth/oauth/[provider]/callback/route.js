import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { exchange, PROVIDERS } from "@/lib/oauth";
import { one, q } from "@/lib/db";
import { createUser, startSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const u = new URL(req.url); const origin = process.env.NEXT_PUBLIC_SITE_URL || u.origin;
  const fail = () => NextResponse.redirect(new URL("/sign-in?error=oauth", origin));
  if (!PROVIDERS[params.provider]) return fail();
  const c = cookies();
  if (!u.searchParams.get("code") || u.searchParams.get("state") !== c.get("oauth_state")?.value) return fail();
  try {
    const info = await exchange(params.provider, u.searchParams.get("code"), `${origin}/api/auth/oauth/${params.provider}/callback`, c.get("oauth_v")?.value);
    const email = info.email || `${params.provider}_${info.id}@users.noreply.local`;
    let user = await one("SELECT id,active FROM users WHERE email=$1", [email]);
    if (!user) { const ref = c.get("cvw_ref")?.value || ""; user = await createUser({ email, name: info.name, oauth: params.provider, referredBy: /^[A-Z0-9]{6,10}$/.test(ref) ? ref : "" }); }
    else if (!user.active) await q("UPDATE users SET active=TRUE WHERE id=$1", [user.id]);
    await startSession(user.id);
    c.set("oauth_state", "", { path: "/", maxAge: 0 });
    return NextResponse.redirect(new URL("/account", origin));
  } catch (e) { console.error("oauth", e); return fail(); }
}
