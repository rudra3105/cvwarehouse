import Link from "next/link";
import { q } from "@/lib/db";
import { jobTypes } from "@/lib/jobs";
import { siteData, T } from "@/lib/site";
import Banners from "@/components/Banners";
import { JobAlertForm } from "@/components/PublicForms";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const site = await siteData().catch(() => ({})); return { title: T(site, "seo.jobs", "ابحث عن وظيفة"), description: "تصفح الوظائف حسب القطاع والنوع والمدينة وتاريخ النشر." }; }
const WIN = { h: 1 / 24, d: 1, w: 7, "2w": 14, m: 30 };
export default async function Page({ searchParams: s }) {
  const where = ["status='live'", "(expires_at IS NULL OR expires_at>now())"], p = [];
  const add = (cond, v) => { p.push(v); where.push(cond.replaceAll("?", "$" + p.length)); };
  if (s.text) add("(title ILIKE ? OR company ILIKE ?)", `%${s.text}%`);
  if (s.sector) add("sector=?", s.sector);
  if (s.type) add("type=?", s.type);
  if (s.city) add("(city ILIKE ? OR state ILIKE ?)", `%${s.city}%`);
  if (s.skills) for (const k of s.skills.split(/[,،]/).map((x) => x.trim()).filter(Boolean)) add("skills ILIKE ?", `%${k}%`);
  if (WIN[s.when]) add("created_at > now() - (? * interval '1 day')", WIN[s.when]);
  const order = { featured: "featured DESC, created_at DESC", alpha: "title ASC", views: "views DESC", recent: "created_at DESC" }[s.sort] || "featured DESC, created_at DESC";
  const per = [10, 25, 50, 100, 200].includes(+s.per) ? +s.per : 10;
  const jobs = await q(`SELECT * FROM jobs WHERE ${where.join(" AND ")} ORDER BY ${order} LIMIT ${per}`, p);
  const [site, cats, locs] = await Promise.all([siteData().catch(() => ({})), q("SELECT name FROM categories WHERE active ORDER BY sort,name"), q("SELECT name FROM locations WHERE active ORDER BY sort,name")]);
  const sectorsList = cats.map((c) => c.name);
  const kw = String(s.text || "").trim().toLowerCase().slice(0, 80); if (kw.length >= 2) await q("INSERT INTO searches(q,results) VALUES($1,$2)", [kw, jobs.length]).catch(() => {});
  const sel = (n, list) => <select name={n} defaultValue={s[n] || ""}><option value="">الكل</option>{list.map((x) => <option key={x}>{x}</option>)}</select>;
  return (<>
    <section className="phead"><div className="wrap"><h1>{T(site, "jobs.title", "ابحث عن وظيفة")}</h1><p>{T(site, "jobs.lead", "صفّ حسب القطاع والمدينة والنوع والمهارات. التقديم يتطلب تسجيل الدخول كمرشح.")}</p><a href="/jobs/rss.xml" style={{ color: "var(--blue)" }}>RSS</a></div></section>
    <section className="sec"><div className="wrap jobs">
      <aside className="jaside"><form className="form" method="GET">
        <label>الوظيفة أو الشركة<input name="text" defaultValue={s.text || ""} /></label>
        <label>القطاع{sel("sector", sectorsList)}</label>
        <label>نوع الوظيفة{sel("type", jobTypes)}</label>
        <label>المدينة أو الإمارة<input name="city" list="cities" defaultValue={s.city || ""} /><datalist id="cities">{locs.map((l) => <option key={l.name} value={l.name} />)}</datalist></label>
        <label>تاريخ النشر<select name="when" defaultValue={s.when || ""}><option value="">كل الأوقات</option><option value="h">آخر ساعة</option><option value="d">آخر 24 ساعة</option><option value="w">آخر أسبوع</option><option value="2w">آخر أسبوعين</option><option value="m">آخر شهر</option></select></label>
        <label>المهارات (بفواصل)<input name="skills" defaultValue={s.skills || ""} /></label>
        <label>الترتيب<select name="sort" defaultValue={s.sort || "featured"}><option value="featured">المميّزة أولاً</option><option value="recent">الأحدث</option><option value="alpha">أبجدي</option><option value="views">الأكثر مشاهدة</option></select></label>
        <label>عدد النتائج<select name="per" defaultValue={String(per)}>{[10, 25, 50, 100, 200].map((n) => <option key={n}>{n}</option>)}</select></label>
        <button className="btn clay">بحث</button>
      </form>
        <Banners site={site} pos="jobs_side" />
        <JobAlertForm cats={sectorsList} defaults={s} />
      </aside>
      <div>
        <Banners site={site} pos="jobs_top" />
        {jobs.length === 0 ? (<div className="empty"><h3>لا توجد وظائف مطابقة حالياً</h3><p>جرّب تخفيف عوامل التصفية، أو اترك الوظائف على AutoPilot فهو يفحص أكثر من 30 موقعاً يومياً.</p><div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", justifyContent: "center" }}><Link href="/autopilot-job-search-service" className="btn clay">جرّب AutoPilot</Link><Link href="/post-job-free" className="btn ghost">انشر وظيفة</Link></div></div>) :
          jobs.map((j) => (<article className="job" key={j.id}><div><h3><Link href={`/jobs/${j.id}`}>{j.title}</Link></h3><p>{j.company} · {j.city}{j.state ? `، ${j.state}` : ""} · {j.type}</p></div><div style={{ textAlign: "end" }}>{j.featured && <span className="tg">مميّزة</span>}<br /><small>{new Date(j.created_at).toLocaleDateString("en-GB")}</small></div><Link href={`/jobs/${j.id}`} className="btn sm">التفاصيل والتقديم</Link></article>))}
      </div>
    </div></section>
  </>);
}
