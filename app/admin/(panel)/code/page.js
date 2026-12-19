import { SettingsForm, Saved } from "@/components/admin/forms";
import { PageHead, Card } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Custom Code" };
export default function Page({ searchParams: s }) {
  return (<><PageHead title="Custom Code" sub="Inject extra scripts or styles: chat widgets, Meta Pixel, Hotjar, verification tags, custom CSS… Added to every public page." /><Saved s={s} />
    <Card><SettingsForm back="/admin/code" fields={[
      { k: "custom_head", l: "Inside <head>", t: "textarea", rows: 7, full: 1, mono: 1, ltr: 1, ph: "<script>…</script> or <style>…</style>" },
      { k: "custom_body", l: "Before </body>", t: "textarea", rows: 7, full: 1, mono: 1, ltr: 1, ph: "<script>…</script>" },
    ]} /><p style={{ color: "#B7791F", marginTop: 14 }}>Only paste code you trust — it runs for every visitor.</p></Card></>);
}
