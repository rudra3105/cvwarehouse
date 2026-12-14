import crypto from "node:crypto";
import { q, one } from "./db";
import { authSecret, getSetting } from "./settings";
import { createUser } from "./auth";
import { sendMail, notifyAdmin } from "./mail";
import { currencies } from "./content";

export const getProduct = (sku) => one("SELECT * FROM products WHERE sku=$1", [sku]);
export const listProducts = (all = false) => q(`SELECT * FROM products ${all ? "" : "WHERE active"} ORDER BY sort, sku`);

export async function checkCoupon(code, amount) {
  code = String(code || "").trim().toUpperCase();
  if (!code) return null;
  const c = await one("SELECT * FROM coupons WHERE code=$1 AND active", [code]);
  if (!c) return { error: "رمز الخصم غير صالح" };
  if (c.expires_at && new Date(c.expires_at) < new Date()) return { error: "انتهت صلاحية الرمز" };
  if (c.max_uses && c.uses >= c.max_uses) return { error: "استُنفد هذا الرمز" };
  const discount = Math.round(Number(amount) * Number(c.percent)) / 100;
  return { code, percent: Number(c.percent), discount };
}

export async function orderToken(id) {
  return crypto.createHmac("sha256", await authSecret()).update("order:" + id).digest("base64url").slice(0, 22);
}
export const chargeIn = async () => {
  const code = (await getSetting("charge_currency", "AED")).toUpperCase();
  const cur = currencies.find((c) => c.code === code) || currencies[0];
  return cur;
};
export async function chargeAmount(order) {
  const cur = await chargeIn();
  const net = Number(order.amount_aed) - Number(order.discount_aed);
  const dec = ["KWD", "BHD", "OMR"].includes(cur.code) ? 3 : 2;
  return { code: cur.code, value: Math.max(0, Number((net * cur.rate).toFixed(dec))), dec };
}

export async function createOrder({ user, email, name, phone, product, coupon, refCode, intake }) {
  let discount = 0, couponCode = "";
  if (coupon) { const c = await checkCoupon(coupon, product.price_aed); if (c?.error) throw new Error(c.error); if (c) { discount = c.discount; couponCode = c.code; } }
  const o = await one(
    `INSERT INTO orders(user_id,email,name,phone,sku,title,amount_aed,discount_aed,coupon,ref_code,intake)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) RETURNING *`,
    [user?.id || null, email.toLowerCase(), name, phone, product.sku, product.name, product.price_aed, discount, couponCode, refCode || "", JSON.stringify(intake || {})]);
  return o;
}

// Idempotent: only the first call that flips status to 'paid' runs fulfilment.
export async function markPaid(orderId, provider, ref = "") {
  const o = await one("UPDATE orders SET status='paid', paid_at=now(), provider=$2, provider_ref=CASE WHEN $3='' THEN provider_ref ELSE $3 END WHERE id=$1 AND status<>'paid' RETURNING *", [orderId, provider, ref]);
  if (o) await fulfil(o);
  return o;
}

export async function fulfil(o) {
  const p = await getProduct(o.sku);
  let user = o.user_id ? await one("SELECT * FROM users WHERE id=$1", [o.user_id]) : await one("SELECT * FROM users WHERE email=$1", [o.email]);
  if (!user) user = await createUser({ email: o.email, name: o.name, phone: o.phone, referredBy: o.ref_code });
  if (!o.user_id) await q("UPDATE orders SET user_id=$1 WHERE id=$2", [user.id, o.id]);
  await q("UPDATE files SET owner_id=$1 WHERE order_id=$2 AND owner_id IS NULL", [user.id, o.id]);
  if (o.coupon) await q("UPDATE coupons SET uses=uses+1 WHERE code=$1", [o.coupon]);

  const kind = p?.kind;
  if (kind === "hr_search") await q("INSERT INTO entitlements(user_id,kind,qty,order_id) VALUES($1,'hr_search',1,$2)", [user.id, o.id]);
  if (kind === "hr_open") await q("INSERT INTO entitlements(user_id,kind,qty,order_id) VALUES($1,'hr_open',$2,$3)", [user.id, parseInt(await getSetting("hr_open_pack", "25"), 10) || 25, o.id]);
  if (kind === "autopilot") await q("INSERT INTO campaigns(user_id,order_id,data,status) VALUES($1,$2,$3,'pending')", [user.id, o.id, JSON.stringify(o.intake || {})]);
  if (kind === "job_featured" && o.intake?.job_id) await q("UPDATE jobs SET featured=TRUE WHERE id=$1", [o.intake.job_id]);

  // affiliate commission (25% by default) on paid amount, never on self referrals
  if (o.ref_code) {
    const ref = await one("SELECT id,email FROM users WHERE ref_code=$1", [o.ref_code]);
    if (ref && ref.email !== o.email) {
      const net = Number(o.amount_aed) - Number(o.discount_aed);
      const pct = Number(await getSetting("commission_percent", "25"));
      await q("INSERT INTO referrals(ref_code,order_id,referred_email,amount_aed,commission_aed) VALUES($1,$2,$3,$4,$5) ON CONFLICT (order_id) DO NOTHING", [o.ref_code, o.id, o.email, net, Math.round(net * pct) / 100]);
    }
  }
  const site = await getSetting("site_name", "CV Warehouse");
  await sendMail({ to: o.email, subject: `تأكيد طلبك #${o.id}`, html: `<p>شكراً ${o.name || ""}،</p><p>استلمنا طلبك «${o.title}» وسنبدأ العمل عليه. يمكنك متابعته من <a href="${process.env.NEXT_PUBLIC_SITE_URL || ""}/account">حسابك</a> (إن لم تضبط كلمة مرور بعد، استخدم «نسيت كلمة المرور»).</p><p>${site}</p>` });
  await notifyAdmin(`طلب مدفوع جديد #${o.id}`, `<p>${o.title} — ${o.email} — ${Number(o.amount_aed) - Number(o.discount_aed)} AED</p>`);
}
