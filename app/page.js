import Link from "next/link";
import Pricing from "@/components/Pricing";
import Roi from "@/components/Roi";
import Dashboard from "@/components/Dashboard";
import Count from "@/components/Count";
import { Testimonials } from "@/components/Extras";
import HomeSlider from "@/components/HomeSlider";
import PostCard from "@/components/PostCard";
import { q, one } from "@/lib/db";
import { siteData, T } from "@/lib/site";
import { CmsPage } from "@/components/CmsPage";
import { sectors, compareRoutes, comparison, plans, services, homeFaqs, homeSteps, guarantees, waLink } from "@/lib/content";

export async function generateMetadata() {
  const site = await siteData().catch(() => ({})); const t = T(site, "seo.home", ""), d = T(site, "seo.home.desc", "");
  return { ...(t ? { title: { absolute: t } } : {}), ...(d ? { description: d } : {}) };
}
const Hl = ({ text }) => text.split(/\[\[(.+?)\]\]/).map((x, i) => (i % 2 ? <em key={i}>{x}</em> : x));
export default async function Home() {
  const def = await one("SELECT * FROM cms_pages WHERE is_default AND active").catch(() => null);
  if (def) return <CmsPage p={def} />;
  const [site, slides, posts] = await Promise.all([siteData().catch(() => ({})), q("SELECT * FROM slides WHERE active ORDER BY sort,id").catch(() => []), q("SELECT type,title,slug,excerpt,image,tags,published_at FROM posts WHERE status='published' AND published_at<=now() ORDER BY published_at DESC LIMIT 3").catch(() => [])]);
  return (
    <>
      <section className="hero">
        <div className="wrap grid">
          <div>
            <span className="over h-in">{T(site, "home.over", "الإمارات · السعودية · قطر")}</span>
            <h1 className="h-in" style={{ "--d": ".1s" }}><Hl text={T(site, "home.title", "تقديمات وظيفية [[مؤتمتة]] بالكامل")} /></h1>
            <p className="lead h-in" style={{ "--d": ".2s" }}>{T(site, "home.lead", "ارفع سيرتك الذاتية مرة واحدة، ويتولّى المحرّك التقديم يومياً على أكثر من 30 موقع توظيف خليجي — ويراجع مستشارون بشريون ملفّك قبل أي إرسال.")}</p>
            <div className="cta h-in" style={{ "--d": ".3s" }}>
              <Link href="/pricing" className="btn">{T(site, "home.cta1", "اختر باقتك")}</Link>
              <a href={waLink()} target="_blank" rel="noopener noreferrer" className="btn ghost">{T(site, "home.cta2", "تحدّث مع خبير مهني")}</a>
            </div>
            <div className="trust h-in" style={{ "--d": ".4s" }}><span>مراجعة بشرية لكل ملف</span><span>كاتب معتمد CPRW</span><span>اتصال آمن SSL</span></div>
          </div>
          <div className="h-in" style={{ "--d": ".25s" }}>
            <Dashboard />
          </div>
        </div>
      </section>

      <HomeSlider slides={slides} />

      <section className="stats">
        <div className="wrap g4">
          <div><b><Count to={300} suffix="K" /></b><span>شركة يمكن الوصول إليها في دول المجلس</span></div>
          <div><b><Count to={30} suffix="+" /></b><span>موقع توظيف تُقدَّم عليه يومياً</span></div>
          <div><b><span className="num" style={{ fontSize: "inherit", color: "inherit" }}>24/7</span></b><span>محرّك يعمل بلا توقف</span></div>
          <div><b><span className="num" style={{ fontSize: "inherit", color: "inherit" }}>2–7</span></b><span>أيام عمل لإتمام توزيع السيرة</span></div>
        </div>
      </section>

      <section className="sec" id="services">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">الخدمات</span>
            <h2 className="h2">من الأتمتة إلى الكتابة، اختر ما ينقصك</h2>
          </div>
          <div className="slist">
            {services.map((s, i) => (
              <Link key={s.slug} href={`/${s.slug}`} className="srow rv">
                <span className="n"><span className="num">{i + 1}</span></span>
                <h3>{s.title}</h3>
                <div className="en">{s.en}</div>
                <p>{s.short}</p>
                <span className="go">التفاصيل ←</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="sec dark">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">كيف يعمل</span>
            <h2 className="h2">خمس خطوات، والمحرّك يتولّى اثنتين منها</h2>
          </div>
          <div className="rail">
            {homeSteps.map(([t, d], i) => {
              const auto = i >= 2 && i <= 3;
              return (
                <div className={"rs rv" + (auto ? " auto" : "")} key={t}>
                  <span className="k num">{i + 1}</span>
                  <h3>{t}</h3>
                  <p>{d}</p>
                  <span className="who">{auto ? "يتولّاها المحرّك" : "بيدك أنت"}</span>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sec alt human">
        <div className="wrap cols">
          <div>
            <span className="eyebrow">مستشارون لا روبوتات</span>
            <h2 className="h2">خلف كل ملف شخصٌ يراجعه</h2>
            <div className="gl">
              {guarantees.map((g, i) => (
                <div key={g.t}><b className="num">{i + 1}</b><h3>{g.t}</h3><p>{g.d}</p></div>
              ))}
            </div>
          </div>
          <div>
            <div className="chat" aria-hidden="true">
              <div className="hd"><em>م</em>مستشار مهني</div>
              <div className="m u">مرحباً، سيرتي جاهزة لكن الردود قليلة. من أين أبدأ؟<small>10:12</small></div>
              <div className="m c">أهلاً! أرسلها لنا وسنراجعها، وغالباً تبدأ بإعادة صياغة متوافقة مع ATS ثم التوزيع.<small>10:14</small></div>
              <div className="m u">وهل تضمنون وظيفة؟<small>10:15</small></div>
              <div className="m c">لا أحد يضمن ذلك بصدق، لكن نرفع فرصك بالانتشار والتحسين والمتابعة.<small>10:16</small></div>
            </div>
            <span className="handnote">مثال توضيحي لمحادثة مع مستشار</span>
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <div className="head"><span className="eyebrow">مساران</span><h2 className="h2">يدوي أم آلي؟ اختر ما يناسب وقتك</h2></div>
          <div className="routes">
            {compareRoutes.map((r) => (
              <article className="route rv" key={r.t}>
                <span className="eyebrow">{r.sub}</span>
                <h3>{r.t}</h3>
                <ul className="pts">{r.pts.map((x) => <li key={x}>{x}</li>)}</ul>
                <Link href={r.href} className="btn clay">{r.cta}</Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Testimonials />

      <section className="sec">
        <div className="wrap">
          <div className="head"><span className="eyebrow">القطاعات</span><h2 className="h2">قطاعات تغطيها شبكتنا في الخليج</h2></div>
          <div className="sectors">
            {sectors.map(([t, d]) => <div className="sct rv" key={t}><h3>{t}</h3><p>{d}</p></div>)}
          </div>
        </div>
      </section>

      <section className="sec" id="pricing">
        <div className="wrap">
          <div className="head">
            <span className="eyebrow">الباقات</span>
            <h2 className="h2">اختر الوتيرة التي تناسب بحثك</h2>
          </div>
          <Pricing />
          <div style={{ marginTop: "1.5rem", textAlign: "center" }}><Link href="/pricing#compare" className="btn ghost">قارن بين الباقات بالتفصيل</Link></div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap"><Roi /></div>
      </section>

      <section className="sec">
        <div className="wrap faqgrid">
          <div>
            <span className="eyebrow">أسئلة شائعة</span>
            <h2 className="h2">قبل أن تبدأ</h2>
            <p style={{ marginTop: "1rem" }}><Link href="/faq" style={{ fontWeight: 600, color: "var(--blue)" }}>كل الأسئلة ←</Link></p>
          </div>
          <div className="faq">{homeFaqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div>
      </section>

      {posts.length > 0 && <section className="sec alt"><div className="wrap"><div className="head"><span className="eyebrow">جديدنا</span><h2 className="h2">من المدوّنة والأخبار</h2></div><div className="posts">{posts.map((p) => <PostCard key={p.type + p.slug} p={p} />)}</div></div></section>}

      <section className="close">
        <div className="wrap">
          <h2>جاهز لتصل سيرتك إلى أصحاب القرار؟</h2>
          <p>ابدأ اليوم، ويتولّى فريقنا والمحرّك الباقي.</p>
          <Link href="/contact" className="btn">ابدأ الآن</Link>
        </div>
      </section>
    </>
  );
}
