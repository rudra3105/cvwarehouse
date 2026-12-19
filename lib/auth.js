import crypto from "node:crypto";
import { cookies } from "next/headers";
import { q, one } from "./db";
import { authSecret } from "./settings";

const COOKIE = "cvw_session";
const b64 = (b) => Buffer.from(b).toString("base64url");
export async function sign(payload, ttlSec = 60 * 60 * 24 * 30) {
  const body = b64(JSON.stringify({ ...payload, exp: Math.floor(Date.now() / 1000) + ttlSec }));
  const mac = crypto.createHmac("sha256", await authSecret()).update(body).digest("base64url");
  return `${body}.${mac}`;
}
export async function verify(token) {
  if (!token || !token.includes(".")) return null;
  const [body, mac] = token.split(".");
  const want = crypto.createHmac("sha256", await authSecret()).update(body).digest("base64url");
  const a = Buffer.from(mac), b = Buffer.from(want);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try { const p = JSON.parse(Buffer.from(body, "base64url").toString()); return p.exp > Date.now() / 1000 ? p : null; } catch { return null; }
}
export function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `s1:${salt.toString("hex")}:${crypto.scryptSync(pw, salt, 32).toString("hex")}`;
}
export function checkPassword(pw, h) {
  if (!h || !h.startsWith("s1:")) return false;
  const [, salt, hex] = h.split(":");
  const x = crypto.scryptSync(pw, Buffer.from(salt, "hex"), 32), y = Buffer.from(hex, "hex");
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
export async function startSession(userId) {
  cookies().set(COOKIE, await sign({ uid: userId }), { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: 60 * 60 * 24 * 30 });
}
export function endSession() { cookies().set(COOKIE, "", { path: "/", maxAge: 0 }); }
export async function currentUser() {
  const t = cookies().get(COOKIE)?.value;
  const p = await verify(t);
  if (!p) return null;
  const u = await one("SELECT id,email,name,phone,role,sector,org,active,ref_code,admin_group,created_at FROM users WHERE id=$1", [p.uid]);
  return u && u.active ? u : null;
}
export async function requireUser() { const u = await currentUser(); if (!u) { const { redirect } = await import("next/navigation"); redirect("/sign-in"); } return u; }
export async function adminPerms(u) {
  if (!u.admin_group) return null; // null = full access (super admin)
  const g = await one("SELECT perms FROM groups WHERE id=$1", [u.admin_group]);
  return new Set(["home", ...(g?.perms || [])]);
}
export async function requireAdmin() {
  const u = await currentUser();
  const { redirect } = await import("next/navigation");
  if (!u || u.role !== "admin") redirect("/admin/login");
  const perms = await adminPerms(u);
  if (perms) {
    const { headers } = await import("next/headers");
    const { sectionFor } = await import("./nav");
    const path = headers().get("x-pathname") || "/admin";
    if (!perms.has(sectionFor(path))) redirect("/admin?denied=1");
  }
  return u;
}
export const newRefCode = () => crypto.randomBytes(4).toString("hex").toUpperCase();
export async function createUser({ email, name = "", phone = "", role = "candidate", password = "", sector = "", org = "", active = true, code = "", referredBy = "", oauth = "" }) {
  email = email.trim().toLowerCase();
  for (let i = 0; i < 5; i++) {
    try {
      return await one(
        "INSERT INTO users(email,name,phone,role,pw_hash,sector,org,active,code,ref_code,referred_by,oauth) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING id,email,name,role",
        [email, name, phone, role, password ? hashPassword(password) : "", sector, org, active, code, newRefCode(), referredBy, oauth]);
    } catch (e) { if (!/ref_code/.test(String(e.message))) throw e; }
  }
}
