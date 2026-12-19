import { q } from "@/lib/db";
import { siteData, T } from "@/lib/site";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const site = await siteData().catch(() => ({})); return { title: T(site, "seo.courses", "الدورات التدريبية"), description: "دورات مختارة لتطوير مهاراتك المهنية ورفع فرصك في سوق العمل الخليجي." }; }
export default async function Page({ searchParams: s }) {
  const cat = String(s.cat || ""); const p = [], w = ["active"]; if (cat) { p.push(cat); w.push(`category=$${p.length}`); }
  const [rows, cats] = await Promise.all([q(`SELECT * FROM courses WHERE ${w.join(" AND ")} ORDER BY id DESC LIMIT 100`, p), q("SELECT name FROM course_categories WHERE active ORDER BY sort,name")]);
  return (<>
    <section className="phead"><div className="wrap"><h1>الدورات التدريبية</h1><p>طوّر مهاراتك بدورات مختارة من جهات تدريب موثوقة.</p></div></section>
    <section className="sec"><div className="wrap">
      {cats.length > 0 && <div className="chips" style={{ marginBottom: "1.6rem" }}><a href="/courses" className={!cat ? "on" : ""}>الكل</a>{cats.map((c) => <a key={c.name} href={`/courses?cat=${encodeURIComponent(c.name)}`} className={cat === c.name ? "on" : ""}>{c.name}</a>)}</div>}
      {rows.length === 0 ? <div className="empty"><h3>لا توجد دورات حالياً</h3><p>تابعنا قريباً.</p></div> : <div className="posts">{rows.map((c) => (
        <article className="post" key={c.id}>{c.image ? <img className="im" src={c.image} alt="" loading="lazy" /> : <span className="im" aria-hidden="true" />}
          <div className="bd"><small>{c.provider}{c.category ? ` · ${c.category}` : ""}</small><h3>{c.title}</h3>{c.descr && <p>{c.descr}</p>}<div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: ".6rem", marginTop: ".4rem" }}><b>{c.price}</b>{c.url && <a className="btn sm" href={c.url} target="_blank" rel="noopener noreferrer nofollow">التفاصيل والتسجيل</a>}</div></div></article>))}</div>}
    </div></section></>);
}
