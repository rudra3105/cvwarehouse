import Link from "next/link";
import { one } from "@/lib/db";
import { CmsPage } from "@/components/CmsPage";
import { notFound } from "next/navigation";
import { pages, legal } from "@/lib/pages";
import { plans, waLink } from "@/lib/content";
import Pricing from "@/components/Pricing";
import Price from "@/components/Price";
import Templates from "@/components/Templates";
import HrSearch from "@/components/HrSearch";

export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) {
  const p = pages[params.slug] || legal[params.slug];
  if (p) return { title: p.title, description: p.lead };
  const c = await one("SELECT title,meta_title,meta_desc FROM cms_pages WHERE slug=$1 AND active", [params.slug]);
  return c ? { title: c.meta_title || c.title, ...(c.meta_desc ? { description: c.meta_desc } : {}) } : {};
}

function Facts({ facts }) {
  return (
    <div className="facts">
      {facts.map(([n, l]) => <div key={l}><b className="num">{n}</b><span>{l}</span></div>)}
    </div>
  );
}

function Legal({ p }) {
  return (
    <>
      <section className="phead"><div className="wrap"><h1>{p.title}</h1><p>{p.lead}</p></div></section>
      <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}>
        {p.blocks.map(([h, t]) => <article className="doc" key={h}><h2>{h}</h2><p>{t}</p></article>)}
        {p.full && <p className="note">النص الكامل والملزم: <a href={p.full} target="_blank" rel="noopener noreferrer" style={{ color: "var(--blue)" }}>الموقع الرسمي لـ CV Warehouse</a></p>}
      </div></section>
    </>
  );
}

export default async function Page({ params }) {
  if (legal[params.slug]) return <Legal p={legal[params.slug]} />;
  if (!pages[params.slug]) { const c = await one("SELECT * FROM cms_pages WHERE slug=$1 AND active", [params.slug]); if (c) return <CmsPage p={c} />; }
  const p = pages[params.slug];
  if (!p) notFound();
  const cta = p.cta?.href?.startsWith("WA:") ? { ...p.cta, href: waLink(p.cta.href.slice(3)), ext: true } : p.cta;
  return (
    <>
      <section className="phead">
        <div className="wrap">
          <div className="crumbs"><Link href="/">الرئيسية</Link> / {p.en}</div>
          <h1>{p.title}</h1>
          <p>{p.lead}</p>
          {cta && <div style={{ marginTop: "1.4rem" }}>{cta.ext ? <a href={cta.href} className="btn clay" target="_blank" rel="noopener noreferrer">{cta.label}</a> : <Link href={cta.href} className="btn clay">{cta.label}</Link>}</div>}
        </div>
      </section>
      {p.facts && <section className="sec" style={{ paddingBottom: 0 }}><div className="wrap"><Facts facts={p.facts} /></div></section>}
      <section className="sec">
        <div className="wrap two">
          <div>
            {p.sections.map((s) => (
              <article className="doc" key={s.h}>
                <h2>{s.h}</h2>
                {s.p && <p>{s.p}</p>}
                {s.list && <ul className="pts">{s.list.map((x) => <li key={x}>{x}</li>)}</ul>}
              </article>
            ))}
          </div>
          {p.steps && (
            <div>
              <span className="kicker">الخطوات</span>
              <div className="steps" style={{ gridTemplateColumns: "1fr", marginTop: "1rem" }}>
                {p.steps.map(([t, d]) => <div className="step" key={t}><h3>{t}</h3><p>{d}</p></div>)}
              </div>
            </div>
          )}
        </div>
      </section>
      {p.packages && (
        <section className="sec alt"><div className="wrap">
          <div className="head"><span className="eyebrow">الباقات</span><h2 className="h2">اختر ما يناسبك</h2></div>
          <div className="pkgs">
            {p.packages.map((k) => (
              <article key={k.name} className={"pkg" + (k.badge ? " feat" : "")}>
                {k.badge && <span className="tg">{k.badge}</span>}
                <h3>{k.name}</h3>
                <div className="pr"><Price aed={k.price} sku={k.sku} /></div>
                <ul>{k.list.map((x) => <li key={x}>{x}</li>)}</ul>
                {k.sku && <Link href={`/checkout/${k.sku}`} className="btn clay" style={{ marginTop: "1rem", width: "100%" }}>اطلب الآن</Link>}
              </article>
            ))}
          </div>
        </div></section>
      )}
      {p.prices && (
        <section className="sec alt"><div className="wrap">
          <div className="head"><span className="eyebrow">الأسعار</span><h2 className="h2">{p.prices.title}</h2></div>
          <div className="pkgs">
            {p.prices.rows.map(([n, v, t, sku]) => (
              <article key={n} className="pkg"><span className="tg">{t}</span><h3>{n}</h3><div className="pr"><Price aed={v} sku={sku} /></div>{sku && <Link href={`/checkout/${sku}`} className="btn clay" style={{ marginTop: "1rem", width: "100%" }}>اطلب الآن</Link>}</article>
            ))}
          </div>
          {p.prices.addons && <p className="note" style={{ marginTop: "1.2rem" }}>إضافات: {p.prices.addons.map(([n, v]) => `${n} ${v}`).join(" · ")} (بالدرهم)</p>}
        </div></section>
      )}
      {p.plans && <section className="sec alt" id="plans"><div className="wrap"><div className="head"><span className="eyebrow">الباقات</span><h2 className="h2">باقات AutoPilot</h2></div><Pricing /></div></section>}
      {p.templates && <section className="sec alt"><div className="wrap"><Templates /></div></section>}
      {p.hrsearch && <section className="sec alt" id="hr"><div className="wrap"><HrSearch /></div></section>}
      {p.faqs && (
        <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}>
          <div className="head"><span className="eyebrow">أسئلة</span><h2 className="h2">أسئلة حول هذه الخدمة</h2></div>
          <div className="faq">{p.faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
        </div></section>
      )}
    </>
  );
}
