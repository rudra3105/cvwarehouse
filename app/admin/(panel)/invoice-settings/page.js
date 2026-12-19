import { SettingsForm, Saved } from "@/components/admin/forms";
import { PageHead, Card } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice Settings" };
export default function Page({ searchParams: s }) {
  return (<><PageHead title="Invoice Settings" sub="Details printed on every invoice." /><Saved s={s} />
    <Card><SettingsForm back="/admin/invoice-settings" fields={[
      { k: "invoice_prefix", l: "Invoice number prefix", def: "INV-" }, { k: "inv_company", l: "Company legal name", ph: "CV Warehouse FZ-LLC" },
      { k: "inv_address", l: "Address", t: "textarea", full: 1 }, { k: "inv_tax_id", l: "Tax / VAT registration number", ltr: 1 }, { k: "inv_vat_percent", l: "VAT % included in prices (0 = none)", t: "number", def: "0", help: "When above 0 the invoice shows the VAT portion of the total." },
      { k: "inv_email", l: "Billing e-mail", t: "email" }, { k: "inv_note", l: "Footer note", t: "textarea", full: 1, ph: "Thank you for your business." },
    ]} /></Card></>);
}
