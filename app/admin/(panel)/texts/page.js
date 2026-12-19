import { q } from "@/lib/db";
import { TEXT_KEYS } from "@/lib/site";
import { textsSave } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Icon } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Texts & Titles" };
export default async function Page({ searchParams: s }) {
  const cur = Object.fromEntries((await q("SELECT key,value FROM texts")).map((r) => [r.key, r.value]));
  return (<>
    <PageHead title="Texts & Titles" sub="Edit headings, button labels, footer copy and SEO titles without touching code. Leave a field empty to use the built-in default (shown as the placeholder)." />
    <Saved s={s} />
    <form action={textsSave}>{TEXT_KEYS.map(([group, items]) => <Card key={group} title={group}><div className="ax-form">{items.map(([k, l, def]) => <div className="ax-f full" key={k}><label>{l}</label>{def.length > 90 ? <textarea className="rtl" name={"t:" + k} defaultValue={cur[k] || ""} placeholder={def} rows={3} /> : <input type="text" className="rtl" name={"t:" + k} defaultValue={cur[k] || ""} placeholder={def} />}</div>)}</div></Card>)}
      <button className="bt g"><Icon n="check" s={16} />Save texts</button></form></>);
}
