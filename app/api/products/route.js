import { NextResponse } from "next/server";
import { listProducts } from "@/lib/orders";
export const dynamic = "force-dynamic";
export async function GET() {
  const rows = await listProducts();
  return NextResponse.json(Object.fromEntries(rows.map((p) => [p.sku, Number(p.price_aed)])), { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
}
