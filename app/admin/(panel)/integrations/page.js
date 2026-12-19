import { SettingsForm, Saved } from "@/components/admin/forms";
import { PageHead, Card } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "AdSense & Analytics" };
export default function Page({ searchParams: s }) {
  return (<><PageHead title="Google AdSense & Analytics" sub="Paste the IDs — scripts are added to every public page (after cookie consent when GDPR mode is on)." /><Saved s={s} />
    <Card><SettingsForm back="/admin/integrations" fields={[
      { k: "ga_id", l: "Google Analytics 4 measurement ID", ph: "G-XXXXXXXXXX", ltr: 1, help: "Admin pages are never tracked." },
      { k: "adsense_id", l: "AdSense publisher ID", ph: "ca-pub-0000000000000000", ltr: 1, help: "Loads the AdSense script. Place ad units with Website → Banners (Embed code)." },
    ]} /></Card>
    <Card title="Built-in visit analytics" sub="Independent of Google: every page view is counted anonymously (no IP stored) and shown in Statistics → Visit Analytics." ><p style={{ color: "#64748B" }}>Nothing to configure.</p></Card></>);
}
