import { q, one } from "@/lib/db";
import { PageHead, Card, LineChart, Bars, Stat } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Visit Analytics" };
export default async function Page({ searchParams: s }) {
  const days = [7, 30, 90].includes(Number(s.d)) ? Number(s.d) : 30; const w = `at > now() - interval '${days} days'`;
  const [tot, daily, pages, refs, dev, ctry] = await Promise.all([
    one(`SELECT COUNT(*)::int AS v, COUNT(DISTINCT sid)::int AS u, (SELECT COUNT(*)::int FROM visits WHERE at > now() - interval '24 hours') AS d1 FROM visits WHERE ${w}`),
    q(`SELECT to_char(d,'DD Mon') AS l, (SELECT COUNT(*)::int FROM visits WHERE date_trunc('day',at)=d) AS v, (SELECT COUNT(DISTINCT sid)::int FROM visits WHERE date_trunc('day',at)=d) AS u
       FROM generate_series(date_trunc('day', now()) - interval '${days - 1} days', date_trunc('day', now()), interval '1 day') d ORDER BY d`),
    q(`SELECT path, COUNT(*)::int n FROM visits WHERE ${w} GROUP BY path ORDER BY n DESC LIMIT 10`),
    q(`SELECT COALESCE(NULLIF(ref,''),'Direct') AS r, COUNT(*)::int n FROM visits WHERE ${w} GROUP BY 1 ORDER BY n DESC LIMIT 8`),
    q(`SELECT COALESCE(NULLIF(device,''),'?') AS d, COUNT(*)::int n FROM visits WHERE ${w} GROUP BY 1 ORDER BY n DESC`),
    q(`SELECT COALESCE(NULLIF(country,''),'Unknown') AS c, COUNT(*)::int n FROM visits WHERE ${w} GROUP BY 1 ORDER BY n DESC LIMIT 8`),
  ]);
  const step = Math.ceil(daily.length / 10);
  return (<>
    <PageHead title="Visit Analytics" sub="First-party, cookie-light analytics: page views and unique visitors. No IP addresses are stored." />
    <div className="ax-tabs">{[7, 30, 90].map((d) => <a key={d} href={`/admin/visits?d=${d}`} className={d === days ? "on" : ""}>Last {d} days</a>)}</div>
    <div className="ax-stats"><Stat tone="c1" icon="eye" n={tot.v} label="Page views" /><Stat tone="c2" icon="users" n={tot.u} label="Unique visitors" /><Stat tone="c3" icon="chart" n={tot.d1} label="Views · last 24h" /></div>
    <Card title="Traffic"><LineChart labels={daily.map((r, i) => (i % step === 0 ? r.l : ""))} series={[{ name: "Page views", color: "#0878B8", data: daily.map((r) => r.v) }, { name: "Visitors", color: "#088848", data: daily.map((r) => r.u) }]} /></Card>
    <div className="ax-grid ax-g2"><Card title="Top pages"><Bars rows={pages.map((r) => [r.path, r.n])} /></Card><Card title="Traffic sources"><Bars rows={refs.map((r) => [r.r, r.n])} /></Card><Card title="Devices"><Bars rows={dev.map((r) => [r.d, r.n])} /></Card><Card title="Countries" sub="From the hosting provider's geo header (Vercel)"><Bars rows={ctry.map((r) => [r.c, r.n])} /></Card></div></>);
}
