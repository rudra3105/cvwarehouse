import { q } from "@/lib/db";
import { PageHead, Card, Empty, Bars } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Jobs by Keyword" };
export default async function Page() {
  const rows = await q("SELECT q, COUNT(*)::int AS n, ROUND(AVG(results))::int AS avg, MAX(at) AS last FROM searches WHERE at > now() - interval '90 days' GROUP BY q ORDER BY n DESC LIMIT 100");
  const zero = rows.filter((r) => r.avg === 0).slice(0, 15);
  return (<>
    <PageHead title="Jobs by Keyword" sub="What visitors search for on the job board (last 90 days). Searches with no results show where to add jobs or categories." />
    <div className="ax-grid ax-g2">
      <Card title="Top searches"><Bars rows={rows.slice(0, 12).map((r) => [r.q, r.n])} /></Card>
      <Card title="Searches with no results" sub="Opportunity: add jobs, feeds or categories for these">{zero.length ? <Bars rows={zero.map((r) => [r.q, r.n])} /> : <p style={{ color: "#64748B" }}>Nothing here — every search found jobs.</p>}</Card>
    </div>
    <Card flush title="All keywords">{rows.length === 0 ? <Empty title="No searches recorded yet" sub="They appear once visitors use the job search box." /> : <div className="ax-tw"><table><thead><tr><th>Keyword</th><th className="n">Searches</th><th className="n">Avg. results</th><th>Last searched</th></tr></thead><tbody>{rows.map((r) => <tr key={r.q}><td className="rtl t">{r.q}</td><td className="n">{r.n}</td><td className="n">{r.avg}</td><td><small>{new Date(r.last).toLocaleDateString("en-GB")}</small></td></tr>)}</tbody></table></div>}</Card></>);
}
