import crypto from "node:crypto";
import { getSecret, getSetting } from "./settings";

export const PROVIDERS = {
  google: { name: "Google", auth: "https://accounts.google.com/o/oauth2/v2/auth", token: "https://oauth2.googleapis.com/token", info: "https://openidconnect.googleapis.com/v1/userinfo", scope: "openid email profile" },
  facebook: { name: "Facebook", auth: "https://www.facebook.com/v19.0/dialog/oauth", token: "https://graph.facebook.com/v19.0/oauth/access_token", info: "https://graph.facebook.com/me?fields=id,name,email", scope: "email public_profile" },
  linkedin: { name: "LinkedIn", auth: "https://www.linkedin.com/oauth/v2/authorization", token: "https://www.linkedin.com/oauth/v2/accessToken", info: "https://api.linkedin.com/v2/userinfo", scope: "openid profile email" },
  x: { name: "X", auth: "https://twitter.com/i/oauth2/authorize", token: "https://api.twitter.com/2/oauth2/token", info: "https://api.twitter.com/2/users/me", scope: "users.read tweet.read", pkce: true },
};
export async function enabledProviders() {
  const out = [];
  for (const k of Object.keys(PROVIDERS)) if ((await getSetting(`${k}_id`)) && (await getSecret(`${k}_secret`))) out.push(k);
  return out;
}
export const b64u = (b) => Buffer.from(b).toString("base64url");
export const pkcePair = () => { const v = b64u(crypto.randomBytes(32)); return { verifier: v, challenge: b64u(crypto.createHash("sha256").update(v).digest()) }; };

export async function exchange(provider, code, redirect, verifier) {
  const P = PROVIDERS[provider];
  const id = await getSetting(`${provider}_id`), secret = await getSecret(`${provider}_secret`);
  const body = new URLSearchParams({ grant_type: "authorization_code", code, redirect_uri: redirect, client_id: id, ...(provider !== "x" ? { client_secret: secret } : {}), ...(verifier ? { code_verifier: verifier } : {}) });
  const headers = { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" };
  if (provider === "x") headers.Authorization = "Basic " + Buffer.from(`${id}:${secret}`).toString("base64");
  const t = await (await fetch(P.token, { method: "POST", headers, body })).json();
  if (!t.access_token) throw new Error("token exchange failed");
  const info = await (await fetch(P.info, { headers: { Authorization: `Bearer ${t.access_token}` } })).json();
  if (provider === "x") return { id: info.data?.id, name: info.data?.name || info.data?.username, email: "" };
  return { id: info.sub || info.id, name: info.name || "", email: (info.email || "").toLowerCase() };
}
