import crypto from "node:crypto";
import { getSecret, getSetting } from "./settings";
import { chargeAmount } from "./orders";

export async function providers() {
  const out = [];
  if (await getSecret("stripe_secret")) out.push({ id: "stripe", label: "بطاقة بنكية (Stripe)" });
  if (await getSecret("tap_secret")) out.push({ id: "tap", label: "بطاقة / مدى / Apple Pay (Tap)" });
  if ((await getSetting("pay_manual", "1")) === "1") out.push({ id: "manual", label: (await getSetting("manual_label")) || "تحويل بنكي أو دفع عبر واتساب" });
  return out;
}

const form = (obj, pre = "", out = []) => {
  for (const [k, v] of Object.entries(obj)) {
    const key = pre ? `${pre}[${k}]` : k;
    if (v && typeof v === "object") form(v, key, out); else out.push(`${encodeURIComponent(key)}=${encodeURIComponent(v)}`);
  }
  return out;
};

export async function startPayment(provider, order, origin, returnToken) {
  const amt = await chargeAmount(order);
  const back = `${origin}/checkout/return?order=${order.id}&t=${returnToken}&provider=${provider}`;
  if (provider === "stripe") {
    const key = await getSecret("stripe_secret");
    const body = form({
      mode: "payment", client_reference_id: String(order.id), customer_email: order.email,
      success_url: back + "&session_id={CHECKOUT_SESSION_ID}", cancel_url: `${origin}/checkout/${order.sku}?cancelled=1`,
      "line_items": [{ quantity: 1, price_data: { currency: amt.code.toLowerCase(), unit_amount: Math.round(amt.value * (amt.dec === 3 ? 1000 : 100)), product_data: { name: order.title } } }],
      metadata: { order_id: String(order.id) },
    }).join("&");
    const r = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions`, { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/x-www-form-urlencoded" }, body });
    const j = await r.json();
    if (!r.ok) throw new Error("Stripe: " + (j.error?.message || r.status));
    return { url: j.url, ref: j.id };
  }
  if (provider === "tap") {
    const key = await getSecret("tap_secret");
    const r = await fetch("https://api.tap.company/v2/charges", {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ amount: amt.value, currency: amt.code, description: order.title, reference: { order: String(order.id) }, customer: { first_name: order.name || "Customer", email: order.email }, source: { id: "src_all" }, redirect: { url: back } }),
    });
    const j = await r.json();
    if (!r.ok || !j.transaction?.url) throw new Error("Tap: " + (j.errors?.[0]?.description || r.status));
    return { url: j.transaction.url, ref: j.id };
  }
  return { url: `${origin}/checkout/success?order=${order.id}&t=${returnToken}`, ref: "" };
}

// Verify a returning payment directly with the provider (works even if webhooks are not set up).
export async function confirmPayment(provider, order, params) {
  if (provider === "stripe") {
    const sid = params.session_id || order.provider_ref;
    if (!sid) return false;
    const r = await fetch(`${process.env.STRIPE_API_BASE || "https://api.stripe.com"}/v1/checkout/sessions/${encodeURIComponent(sid)}`, { headers: { Authorization: `Bearer ${await getSecret("stripe_secret")}` } });
    const j = await r.json();
    return r.ok && j.payment_status === "paid" && String(j.client_reference_id) === String(order.id) ? sid : false;
  }
  if (provider === "tap") {
    const id = params.tap_id || order.provider_ref;
    if (!id) return false;
    const r = await fetch(`https://api.tap.company/v2/charges/${encodeURIComponent(id)}`, { headers: { Authorization: `Bearer ${await getSecret("tap_secret")}` } });
    const j = await r.json();
    return r.ok && j.status === "CAPTURED" && String(j.reference?.order) === String(order.id) ? id : false;
  }
  return false;
}

export function verifyStripeSignature(raw, header, secret) {
  if (!header || !secret) return false;
  const p = Object.fromEntries(header.split(",").map((x) => x.split("=")));
  const mac = crypto.createHmac("sha256", secret).update(`${p.t}.${raw}`).digest("hex");
  try { return crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(p.v1 || "")) && Math.abs(Date.now() / 1000 - Number(p.t)) < 600; } catch { return false; }
}
