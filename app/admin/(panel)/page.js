import Link from "next/link";
import { one, q } from "@/lib/db";
import { providers } from "@/lib/pay";
import { enabledProviders } from "@/lib/oauth";
import { mailEnabled } from "@/lib/mail";
import { Card, PageHead, Stat, LineChart, Status, Icon, ago, money, Empty } from "@/components/admin/ui";
export const dynamic = "force-dynamic";
export const metadata = { title: "Dashboard" };
export default async function Page({ searchParams: s }) {
  const [st, series, latest, apps, orders, prov, oauth, mail, vis] = await Promise.all([
    one(`SELECT (SELECT COUNT(*)::int FROM jobs WHERE status='live') jobs_live, (SELECT COUNT(*)::int FROM jobs) jobs_all, (SELECT COUNT(*)::int FROM jobs WHERE status='pending') jobs_p,
      (SELECT COUNT(*)::int FROM users WHERE role='candidate') seekers, (SELECT COUNT(*)::int FROM users WHERE role='employer') employers, (SELECT COUNT(*)::int FROM applications) apps,
      (SELECT COUNT(*)::int FROM orders WHERE status='pending') pending, (SELECT COUNT(*)::int FROM leads WHERE status='new') leads, (SELECT COUNT(*)::int FROM campaigns WHERE status='pending') camp,
      (SELECT COUNT(*)::int FROM reviews WHERE status='pending') reviews,
      (SELECT COALESCE(SUM(amount_aed-discount_aed),0) FROM orders WHERE status='paid' AND paid_at > now() - interval '30 days') rev30,
      (SELECT COALESCE(SUM(amount_aed-discount_aed),0) FROM orders WHERE status='paid') rev`),
    q(`SELECT to_char(m,'Mon') AS l,
      (SELECT COUNT(*)::int FROM jobs WHERE date_trunc('month',created_at)=m) AS jobs,
      (SELECT COUNT(*)::int FROM users WHERE role='candidate' AND date_trunc('month',created_at)=m) AS seekers,
      (SELECT COUNT(*)::int FROM users WHERE role='employer' AND date_trunc('month',created_at)=m) AS employers
      FROM generate_series(date_trunc('month', now()) - interval '11 months', date_trunc('month', now()), interval '1 month') m ORDER BY m`),
    q("SELECT id,title,company,status,created_at FROM jobs ORDER BY id DESC LIMIT 7"),
    q("SELECT a.id,a.name,a.created_at,j.title FROM applications a JOIN jobs j ON j.id=a.job_id ORDER BY a.id DESC LIMIT 6"),
    q("SELECT id,title,email,status,amount_aed,discount_aed,created_at FROM orders ORDER BY id DESC LIMIT 6"),
    providers(), enabledProviders(), mailEnabled(),
    one("SELECT COUNT(*)::int AS n, COUNT(DISTINCT sid)::int AS u FROM visits WHERE at > now() - interval '7 days'"),
  ]);
  const todo = [
    !prov.some((p) => p.id !== "manual") && ["Connect a payment gateway — paste your Stripe or Tap key", "/admin/settings", "card"],
    !mail && ["Connect e-mail (Resend) for activation codes, alerts & newsletters", "/admin/settings", "mail"],
    st.jobs_p > 0 && [`${st.jobs_p} job${st.jobs_p > 1 ? "s" : ""} waiting for approval`, "/admin/jobs?status=pending", "briefcase"],
    st.pending > 0 && [`${st.pending} order${st.pending > 1 ? "s" : ""} awaiting payment`, "/admin/orders?status=pending", "dollar"],
    st.reviews > 0 && [`${st.reviews} company review${st.reviews > 1 ? "s" : ""} to moderate`, "/admin/m/reviews", "star"],
    st.camp > 0 && [`${st.camp} AutoPilot campaign${st.camp > 1 ? "s" : ""} to set up`, "/admin/campaigns", "users"],
    st.leads > 0 && [`${st.leads} new message${st.leads > 1 ? "s" : ""}`, "/admin/messages", "mail"],
  ].filter(Boolean);
  return (<>
    {s.denied && <div className="ax-warn" style={{ background: "#FDE5E2", borderColor: "#F0C4C0", color: "#7a1d15" }}>Your administrator group doesn&apos;t have access to that section.</div>}
    <PageHead title="Dashboard" sub="A live overview of jobs, users, sales and what needs your attention." />
    <div className="ax-stats">
      <Stat tone="c1" icon="briefcase" n={st.jobs_live} label="Live Jobs" note={`${st.jobs_all} in total`} href="/admin/jobs" />
      <Stat tone="c2" icon="users" n={st.seekers} label="Jobseekers" note="View details →" href="/admin/users?role=candidate" />
      <Stat tone="c3" icon="briefcase" n={st.employers} label="Employers" note="View details →" href="/admin/users?role=employer" />
      <Stat tone="c4" icon="file" n={st.apps} label="Job Applications" note="View details →" href="/admin/applications" />
      <Stat tone="c5" icon="dollar" n={money(st.rev30)} label="Sales · last 30 days" note={`${money(st.rev)} all time`} href="/admin/orders?status=paid" />
    </div>
    <div className="ax-split">
      <div>
        <Card title="Growth — last 12 months" sub="New jobs, jobseekers and employers per month">
          <LineChart labels={series.map((r) => r.l)} series={[{ name: "New jobs", color: "#E0A01E", data: series.map((r) => r.jobs) }, { name: "Jobseekers", color: "#088848", data: series.map((r) => r.seekers) }, { name: "Employers", color: "#0878B8", data: series.map((r) => r.employers) }]} />
        </Card>
        <div className="ax-grid ax-g2">
          <Card flush title="Latest orders" actions={<Link href="/admin/orders" className="bt o sm">All</Link>}>
            {orders.length ? <div className="ax-tw"><table><tbody>{orders.map((o) => <tr key={o.id}><td><span className="t">{o.title}</span><small dir="ltr">{o.email}</small></td><td className="n">{money(Number(o.amount_aed) - Number(o.discount_aed), "")}</td><td><Status s={o.status} /></td></tr>)}</tbody></table></div> : <Empty title="No orders yet" />}
          </Card>
          <Card flush title="Latest applications" actions={<Link href="/admin/applications" className="bt o sm">All</Link>}>
            {apps.length ? <div className="ax-tw"><table><tbody>{apps.map((a) => <tr key={a.id}><td><span className="t">{a.name}</span><small className="rtl">{a.title}</small></td><td className="n"><small>{ago(a.created_at)}</small></td></tr>)}</tbody></table></div> : <Empty title="No applications yet" />}
          </Card>
        </div>
      </div>
      <div>
        <Card title="Needs your attention">
          {todo.length ? <div className="ax-todo">{todo.map(([t, h, i]) => <Link key={t} href={h}><Icon n={i} s={17} c="#0878B8" />{t}</Link>)}</div> : <p style={{ color: "#64748B" }}>All clear — nothing is waiting for you.</p>}
        </Card>
        <Card title="Latest jobs" actions={<Link href="/admin/jobs" className="bt o sm">Manage</Link>}>
          {latest.length ? <ul className="ax-list">{latest.map((j) => <li key={j.id}><span className="rtl"><Link href={`/jobs/${j.id}`} target="_blank">{j.title}</Link><br /><small>{j.company}</small></span><span style={{ textAlign: "right" }}><Status s={j.status} /><br /><small>{ago(j.created_at)}</small></span></li>)}</ul> : <p style={{ color: "#64748B" }}>No jobs yet.</p>}
        </Card>
        <Card title="Site status">
          <div className="ax-mini">
            <div><b>{vis.n}</b><span>page views · 7 days</span></div><div><b>{vis.u}</b><span>visitors · 7 days</span></div>
            <div><b>{prov.filter((p) => p.id !== "manual").length ? "On" : "Off"}</b><span>online payments</span></div><div><b>{mail ? "On" : "Off"}</b><span>e-mail</span></div>
            <div><b>{oauth.length}</b><span>social logins</span></div>
          </div>
        </Card>
      </div>
    </div>
  </>);
}
