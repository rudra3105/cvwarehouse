import { SettingsForm, Saved } from "@/components/admin/forms";
import { PageHead, Card } from "@/components/admin/ui";
import Link from "next/link";
export const dynamic = "force-dynamic";
export const metadata = { title: "GDPR" };
export default function Page({ searchParams: s }) {
  return (<><PageHead title="GDPR & Cookie consent" sub="Consent banner for analytics/ad scripts, plus self-service data export and deletion for users." /><Saved s={s} />
    <Card title="Cookie banner"><SettingsForm back="/admin/gdpr" fields={[
      { k: "gdpr_enabled", l: "Show the cookie banner and load Analytics/AdSense only after the visitor accepts", t: "bool", def: "1" },
      { k: "gdpr_text", l: "Banner text (Arabic)", t: "textarea", full: 1 },
    ]} /></Card>
    <Card title="User rights"><ul style={{ paddingLeft: 18, lineHeight: 1.9 }}><li><b>Export:</b> every user can download their data (JSON) from their account page.</li><li><b>Erase:</b> users can delete their account from “My account”; you can also erase anyone from <Link href="/admin/users?role=candidate" style={{ color: "#0878B8" }}>Users</Link>. Orders are kept anonymised for accounting.</li><li><b>Policies:</b> edit the Privacy and Terms pages — they are built-in pages; add your own legal text as a custom page in <Link href="/admin/pages" style={{ color: "#0878B8" }}>Pages</Link>.</li></ul></Card></>);
}
