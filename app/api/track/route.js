import { NextResponse } from "next/server";
import crypto from "node:crypto";
import { q } from "@/lib/db";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const BOT = /bot|crawl|spider|slurp|preview|monitor|curl|wget|headless|lighthouse/i;
const seen = new Map();
export async function POST(req) {
  const b = await req.json().catch(() => ({})); const ua = req.headers.get("user-agent") || "";
  const path = String(b.path || "/").split("?")[0].slice(0, 200);
  if (BOT.test(ua) || path.startsWith("/admin") || path.startsWith("/api") || !/^\/[^\s]*$/.test(path)) return new NextResponse(null, { status: 204 });
  const sid = String(b.sid || "").replace(/[^a-z0-9]/gi, "").slice(0, 24);
  const k = sid + path, now = Date.now(); if (seen.get(k) && now - seen.get(k) < 3000) return new NextResponse(null, { status: 204 }); seen.set(k, now); if (seen.size > 5000) seen.clear();
  let ref = ""; try { const u = new URL(String(b.ref || "")); if (u.hostname && !u.hostname.endsWith(new URL(req.url).hostname)) ref = u.hostname.replace(/^www\./, "").slice(0, 80); } catch {}
  const device = /ipad|tablet/i.test(ua) ? "Tablet" : /mobi|android|iphone/i.test(ua) ? "Mobile" : "Desktop";
  const country = (req.headers.get("x-vercel-ip-country") || req.headers.get("cf-ipcountry") || "").slice(0, 2);
  await q("INSERT INTO visits(path,ref,device,country,sid) VALUES($1,$2,$3,$4,$5)", [path, ref, device, country, sid || crypto.randomBytes(6).toString("hex")]);
  if (Math.random() < 0.01) await q("DELETE FROM visits WHERE at < now() - interval '400 days'");
  return new NextResponse(null, { status: 204 });
}
