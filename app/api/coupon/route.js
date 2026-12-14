import { NextResponse } from "next/server";
import { checkCoupon } from "@/lib/orders";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const u = new URL(req.url);
  return NextResponse.json((await checkCoupon(u.searchParams.get("code"), Number(u.searchParams.get("amount")) || 0)) || {});
}
