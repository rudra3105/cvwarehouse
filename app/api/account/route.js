import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { getSetting } from "@/lib/settings";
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
  return NextResponse.json({ error: "bad" }, { status: 400 });
}
