import { SettingsForm, Saved } from "@/components/admin/forms";
import { PageHead, Card } from "@/components/admin/ui";
import { PROVIDERS } from "@/lib/oauth";
export const dynamic = "force-dynamic";
export const metadata = { title: "Configuration Options" };
export default function Page({ searchParams: s }) {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://YOUR-DOMAIN";
  const social = Object.entries(PROVIDERS).flatMap(([k, P]) => [{ k: `${k}_id`, l: `${P.name} Client ID` }, { k: `${k}_secret`, l: `${P.name} Client Secret`, secret: 1 }]);
  return (<>
    <PageHead title="Configuration Options" sub="Core site, job-board, e-mail and sign-in settings. Secret keys are stored encrypted and never shown again." />
    <Saved s={s} />
    <Card title="General & job board"><SettingsForm back="/admin/settings" fields={[
      { k: "site_name", l: "Site name", def: "مستودع السير الذاتية" }, { k: "contact_email", l: "Public contact e-mail", t: "email" }, { k: "contact_phone", l: "Public phone", ltr: 1 }, { k: "whatsapp", l: "WhatsApp number (digits only)", ltr: 1, help: "Used by the floating WhatsApp button. Leave empty for the default." },
      { k: "social_linkedin", l: "LinkedIn URL", t: "url" }, { k: "social_youtube", l: "YouTube URL", t: "url" }, { k: "social_instagram", l: "Instagram URL", t: "url" }, { k: "social_x", l: "X / Twitter URL", t: "url" },
      { h: "Job board" }, { k: "auto_approve_jobs", l: "Auto-approve jobs posted by employers (skip moderation)", t: "bool" }, { k: "job_expiry_days", l: "Days a job stays live", t: "number", def: "15" },
      { h: "Store & affiliates" }, { k: "commission_percent", l: "Affiliate commission %", t: "number", def: "25" }, { k: "referral_goal", l: "Referrals needed for the “refer & earn” reward", t: "number", def: "5" }, { k: "coupon_percent", l: "Welcome coupon %", t: "number", def: "10" }, { k: "hr_open_pack", l: "E-mails per “open contacts” pack", t: "number", def: "25" },
      { k: "coupon_popup", l: "Show the welcome-coupon pop-up to new visitors", t: "bool", def: "1" },
    ]} /></Card>
    <Card title="E-mail (Resend)" sub="Needed for activation codes, password reset, job alerts, order notices and the newsletter. Without it accounts activate instantly."><SettingsForm back="/admin/settings" fields={[
      { k: "resend_key", l: "Resend API key", secret: 1, ph: "re_…" }, { k: "mail_from", l: "Sender address", ph: "CV Warehouse <noreply@yourdomain.com>", help: "The domain must be verified in Resend." }, { k: "admin_notify_email", l: "Send admin notifications to", t: "email" }]} /></Card>
    <Card title="Social sign-in" sub={`Create an OAuth app with each provider and use this callback: ${origin}/api/auth/oauth/<provider>/callback (google / facebook / linkedin / x).`}><SettingsForm back="/admin/settings" fields={social} /></Card>
  </>);
}
