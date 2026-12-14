import { NextResponse } from "next/server";
import { allSettings } from "@/lib/settings";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() {
  const s = await allSettings();
  const tm = await q("SELECT name,role,body FROM testimonials WHERE active ORDER BY id DESC LIMIT 6");
  return NextResponse.json({ popup: s.coupon_popup === "1", pct: Number(s.coupon_percent || 10), testimonials: tm }, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
}
