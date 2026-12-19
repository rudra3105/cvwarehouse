import { q, one } from "@/lib/db";
import { PageHead, Card, LineChart, Bars, money, Stat } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Reports" };
export default async function Page() {
  const [rev, byProd, byCat, st, byStatus] = await Promise.all([
    q(`SELECT to_char(m,'Mon') AS l, COALESCE((SELECT SUM(amount_aed-discount_aed) FROM orders WHERE status='paid' AND date_trunc('month',paid_at)=m),0)::float AS rev, (SELECT COUNT(*)::int FROM orders WHERE status='paid' AND date_trunc('month',paid_at)=m) AS n
       FROM generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') m ORDER BY m`),
    q("SELECT title, COUNT(*)::int AS n, SUM(amount_aed-discount_aed)::float AS rev FROM orders WHERE status='paid' GROUP BY title ORDER BY rev DESC LIMIT 8"),
    q("SELECT COALESCE(NULLIF(sector,''),'—') AS c, COUNT(*)::int AS n FROM jobs WHERE status='live' GROUP BY 1 ORDER BY n DESC LIMIT 8"),
    one(`SELECT (SELECT COUNT(*)::int FROM orders WHERE status='paid') paid, (SELECT COUNT(*)::int FROM orders) total, (SELECT COALESCE(AVG(amount_aed-discount_aed),0)::float FROM orders WHERE status='paid') aov,
       (SELECT COUNT(*)::int FROM applications) apps, (SELECT COUNT(*)::int FROM jobs WHERE status='live') jobs`),
    q("SELECT status, COUNT(*)::int n FROM orders GROUP BY status ORDER BY n DESC"),
  ]);
  return (<>
    <PageHead title="Reports" sub="Sales and marketplace performance." />
    <div className="ax-stats"><Stat tone="c2" icon="dollar" n={money(rev.reduce((a, r) => a + r.rev, 0))} label="Revenue · 12 months" /><Stat tone="c1" icon="card" n={st.paid} label="Paid orders" note={`${st.total ? Math.round((st.paid / st.total) * 100) : 0}% of all orders`} /><Stat tone="c3" icon="chart" n={money(st.aov)} label="Average order value" /><Stat tone="c5" icon="briefcase" n={st.jobs} label="Live jobs" note={`${st.apps} applications`} /></div>
    <Card title="Revenue by month (AED)"><LineChart labels={rev.map((r) => r.l)} series={[{ name: "Revenue", color: "#088848", data: rev.map((r) => Math.round(r.rev)) }]} /></Card>
    <div className="ax-grid ax-g2"><Card title="Best-selling services (AED)"><Bars rows={byProd.map((r) => [r.title, Math.round(r.rev)])} /></Card><Card title="Live jobs by category"><Bars rows={byCat.map((r) => [r.c, r.n])} /></Card></div>
    <Card title="Orders by status"><Bars rows={byStatus.map((r) => [r.status, r.n])} /></Card></>);
}
