import crypto from "node:crypto";
import { q, one } from "./db";

let cache = { at: 0, map: null };
export async function allSettings() {
  if (cache.map && Date.now() - cache.at < 5000) return cache.map;
  const rows = await q("SELECT key, value FROM settings");
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  cache = { at: Date.now(), map };
  return map;
}
export async function getSetting(key, fallback = "") {
  const m = await allSettings();
  const v = m[key];
  return v === undefined || v === "" ? fallback : v;
}
export async function setSetting(key, value) {
  await q("INSERT INTO settings(key, value) VALUES($1,$2) ON CONFLICT (key) DO UPDATE SET value=$2", [key, String(value ?? "")]);
  cache = { at: 0, map: null };
}

// Secret used to sign sessions and encrypt API keys. Uses AUTH_SECRET if set, else generated once and stored in the DB.
export async function authSecret() {
  if (process.env.AUTH_SECRET) return process.env.AUTH_SECRET;
  const have = await one("SELECT value FROM settings WHERE key='_auth_secret'");
  if (have?.value) return have.value;
  await q("INSERT INTO settings(key,value) VALUES('_auth_secret',$1) ON CONFLICT (key) DO NOTHING", [crypto.randomBytes(32).toString("hex")]);
  return (await one("SELECT value FROM settings WHERE key='_auth_secret'")).value;
}
const key = async () => crypto.createHash("sha256").update(await authSecret()).digest();
export async function encrypt(text) {
  if (!text) return "";
  const iv = crypto.randomBytes(12), c = crypto.createCipheriv("aes-256-gcm", await key(), iv);
  const enc = Buffer.concat([c.update(text, "utf8"), c.final()]);
  return "enc:" + Buffer.concat([iv, c.getAuthTag(), enc]).toString("base64");
}
export async function decrypt(v) {
  if (!v || !v.startsWith("enc:")) return v || "";
  try {
    const b = Buffer.from(v.slice(4), "base64");
    const d = crypto.createDecipheriv("aes-256-gcm", await key(), b.subarray(0, 12));
    d.setAuthTag(b.subarray(12, 28));
    return Buffer.concat([d.update(b.subarray(28)), d.final()]).toString("utf8");
  } catch { return ""; }
}
export const SECRET_KEYS = ["stripe_secret", "stripe_webhook_secret", "tap_secret", "resend_key", "google_secret", "facebook_secret", "linkedin_secret", "x_secret"];
export async function getSecret(k) { return decrypt(await getSetting(k)); }
export async function saveSetting(k, v) { await setSetting(k, SECRET_KEYS.includes(k) ? await encrypt(v) : v); }
