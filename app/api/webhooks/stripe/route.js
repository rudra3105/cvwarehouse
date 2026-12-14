import { NextResponse } from "next/server";
import { getSecret } from "@/lib/settings";
import { verifyStripeSignature } from "@/lib/pay";
import { markPaid } from "@/lib/orders";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const raw = await req.text();
  const secret = await getSecret("stripe_webhook_secret");
  if (!verifyStripeSignature(raw, req.headers.get("stripe-signature"), secret)) return NextResponse.json({ error: "bad signature" }, { status: 400 });
  const ev = JSON.parse(raw);
  if (ev.type === "checkout.session.completed" && ev.data.object.payment_status === "paid") {
    const id = Number(ev.data.object.client_reference_id || ev.data.object.metadata?.order_id);
    if (id) await markPaid(id, "stripe", ev.data.object.id);
  }
  return NextResponse.json({ received: true });
}
