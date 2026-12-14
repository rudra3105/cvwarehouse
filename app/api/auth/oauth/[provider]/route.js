import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { PROVIDERS, pkcePair, b64u } from "@/lib/oauth";
import { getSetting } from "@/lib/settings";
import crypto from "node:crypto";
export const dynamic = "force-dynamic";
export async function GET(req, { params }) {
  const P = PROVIDERS[params.provider]; const origin = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const id = P && (await getSetting(`${params.provider}_id`));
  if (!P || !id) return NextResponse.redirect(new URL("/sign-in?error=provider", origin));
  const state = b64u(crypto.randomBytes(16)); const pk = pkcePair();
  const c = cookies(); const opt = { httpOnly: true, sameSite: "lax", secure: origin.startsWith("https"), path: "/", maxAge: 600 };
  c.set("oauth_state", state, opt); c.set("oauth_v", pk.verifier, opt);
  const u = new URL(P.auth);
  u.searchParams.set("client_id", id); u.searchParams.set("redirect_uri", `${origin}/api/auth/oauth/${params.provider}/callback`);
  u.searchParams.set("response_type", "code"); u.searchParams.set("scope", P.scope); u.searchParams.set("state", state);
  if (P.pkce) { u.searchParams.set("code_challenge", pk.challenge); u.searchParams.set("code_challenge_method", "S256"); }
  return NextResponse.redirect(u);
}
