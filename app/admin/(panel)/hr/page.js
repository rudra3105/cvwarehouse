import { q, one } from "@/lib/db";
import { hrImport, hrClear } from "@/lib/admin-actions";
import { PageHead, Card, Empty } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "HR Contacts" };
export default async function Page() {
  const n = (await one("SELECT COUNT(*)::int AS n FROM hr_contacts")).n; const sample = await q("SELECT * FROM hr_contacts ORDER BY id DESC LIMIT 25");
  return (<>
    <PageHead title={`HR Contacts (${n})`} sub="The database customers search and unlock with credits. Import a CSV with: person,title,level,company,city,country,email,phone. Make sure you have the legal right to use this data." />
    <Card title="Import"><form action={hrImport} className="row-a"><input type="file" name="file" accept=".csv" required /><button className="bt g">Import CSV</button></form><p style={{ color: "#64748B", marginTop: 10 }}>country: UAE, KSA, Qatar, Kuwait, Oman, Bahrain · level: Director, Manager, VP, C-Team, Staff</p>
      {n > 0 && <form action={hrClear} style={{ marginTop: 12 }}><Confirm msg="Delete ALL HR contacts?">Delete all contacts</Confirm></form>}</Card>
    <Card flush title="Latest contacts">{sample.length === 0 ? <Empty title="No contacts imported" /> : <div className="ax-tw"><table><thead><tr><th>Name</th><th>Title</th><th>Level</th><th>Company</th><th>Country</th><th>E-mail</th></tr></thead><tbody>{sample.map((c) => <tr key={c.id}><td className="t">{c.person}</td><td>{c.title}</td><td>{c.level}</td><td>{c.company}</td><td>{c.country}</td><td dir="ltr">{c.email}</td></tr>)}</tbody></table></div>}</Card></>);
}
