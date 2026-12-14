import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { orderToken, markPaid } from "@/lib/orders";
import { confirmPayment } from "@/lib/pay";
export const dynamic = "force-dynamic";
export async function GET(req) {
  const u = new URL(req.url);
  const id = Number(u.searchParams.get("order")), t = u.searchParams.get("t") || "", provider = u.searchParams.get("provider");
  const order = id ? await one("SELECT * FROM orders WHERE id=$1", [id]) : null;
  const dest = new URL(`/checkout/success?order=${id}&t=${t}`, u.origin);
  if (!order || (await orderToken(id)) !== t) return NextResponse.redirect(new URL("/", u.origin));
  if (order.status !== "paid") {
    const ref = await confirmPayment(provider, order, Object.fromEntries(u.searchParams));
    if (ref) await markPaid(order.id, provider, ref);
  }
  return NextResponse.redirect(dest);
}
