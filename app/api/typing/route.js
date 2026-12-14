import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const b = await req.json().catch(() => ({}));
  const wpm = Math.max(0, Math.min(300, parseInt(b.wpm, 10) || 0)), acc = Math.max(0, Math.min(100, parseInt(b.acc, 10) || 0));
  const code = "CVW-" + crypto.randomBytes(4).toString("hex").toUpperCase();
  await q("INSERT INTO typing_certs(code,name,wpm,acc,grade,level,lang) VALUES($1,$2,$3,$4,$5,$6,$7)", [code, String(b.name || "").slice(0, 80), wpm, acc, String(b.grade || "").slice(0, 3), String(b.level || "").slice(0, 20), b.lang === "en" ? "en" : "ar"]);
  return NextResponse.json({ code });
}
