import { getSecret, getSetting } from "./settings";
export async function sendMail({ to, subject, html }) {
  const key = await getSecret("resend_key");
  if (!key) { console.log("MAIL (no provider configured)", to, subject); return false; }
  const from = (await getSetting("mail_from")) || "CV Warehouse <onboarding@resend.dev>";
  try {
    const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" }, body: JSON.stringify({ from, to, subject, html: `<div dir="rtl" style="font-family:Tahoma,Arial,sans-serif;line-height:1.8">${html}</div>` }) });
    if (!r.ok) console.error("mail failed", r.status, await r.text());
    return r.ok;
  } catch (e) { console.error("mail error", e); return false; }
}
export const mailEnabled = async () => !!(await getSecret("resend_key"));
export async function notifyAdmin(subject, html) {
  const to = await getSetting("admin_notify_email");
  if (to) await sendMail({ to, subject, html });
}
