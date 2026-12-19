import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { eraseUser, exportUser } from "@/lib/gdpr";
import { endSession } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (b.action === "claim") {
    const goal = parseInt(await getSetting("referral_goal", "5"), 10);
    const n = (await one("SELECT COUNT(DISTINCT referred_email)::int AS n FROM referrals WHERE ref_code=$1", [u.ref_code])).n;
    const used = (await one("SELECT COUNT(*)::int AS n FROM reward_claims WHERE user_id=$1 AND status<>'rejected'", [u.id])).n;
    if (n < goal * (used + 1)) return NextResponse.json({ error: "لم تبلغ الهدف بعد" }, { status: 400 });
    await q("INSERT INTO reward_claims(user_id,choice) VALUES($1,$2)", [u.id, b.choice === "autopilot" ? "autopilot" : "cvd"]);
    return NextResponse.json({ ok: true });
  }
  if (b.action === "delete") {
    if (u.role === "admin") return NextResponse.json({ error: "حساب المدير لا يُحذف من هنا" }, { status: 400 });
    await eraseUser(u.id); endSession(); return NextResponse.json({ ok: true });
  }
  return NextResponse.json({ error: "bad" }, { status: 400 });
}
export async function GET() {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  return new NextResponse(JSON.stringify(await exportUser(u.id), null, 2), { headers: { "Content-Type": "application/json", "Content-Disposition": 'attachment; filename="my-data.json"' } });
}
