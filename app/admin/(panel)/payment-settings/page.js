import { SettingsForm, Saved } from "@/components/admin/forms";
import { PageHead, Card } from "@/components/admin/ui";
import { providers } from "@/lib/pay";
import { Badge } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Payment Gateways" };
export default async function Page({ searchParams: s }) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://YOUR-DOMAIN"; const on = (await providers()).map((p) => p.id);
  return (<>
    <PageHead title="Payment Gateways" sub="Paste a key and checkout works immediately — no redeploy. Keys are encrypted in the database.">{on.map((p) => <Badge key={p} t={p + " on"} c="g" />)}</PageHead>
    <Saved s={s} />
    <Card title="Online payments"><SettingsForm back="/admin/payment-settings" fields={[
      { h: "Stripe" }, { k: "stripe_secret", l: "Secret key", secret: 1, ph: "sk_live_… or sk_test_…", help: "This one key is enough: the site verifies the payment when the customer returns." },
      { k: "stripe_webhook_secret", l: "Webhook signing secret (recommended)", secret: 1, ph: "whsec_…", help: `In Stripe → Developers → Webhooks add ${origin}/api/webhooks/stripe for the event checkout.session.completed.` },
      { h: "Tap Payments (Gulf cards, mada, Apple Pay)" }, { k: "tap_secret", l: "Secret key", secret: 1, ph: "sk_live_… or sk_test_…" },
      { h: "Currency" }, { k: "charge_currency", l: "Charge currency", def: "AED", help: "Base prices are in AED; customers can browse in other currencies at approximate rates, but are charged in this currency." },
    ]} /></Card>
    <Card title="Manual payments" sub="Bank transfer / WhatsApp. The order stays pending until you press “Mark paid” in Payments → Approve Payments."><SettingsForm back="/admin/payment-settings" fields={[
      { k: "pay_manual", l: "Offer manual payment at checkout", t: "bool", def: "1" }, { k: "manual_label", l: "Method name", ph: "Bank transfer or WhatsApp" }, { k: "manual_instructions", l: "Instructions shown after ordering", t: "textarea", full: 1, ph: "Bank name, IBAN, beneficiary…" },
    ]} /></Card></>);
}
