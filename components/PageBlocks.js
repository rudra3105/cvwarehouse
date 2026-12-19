import Link from "next/link";
import Price from "@/components/Price";
import Pricing from "@/components/Pricing";
import Templates from "@/components/Templates";
import HrSearch from "@/components/HrSearch";
import { pages } from "@/lib/pages";

// Dynamic blocks that can be dropped into an editable page: <div data-block="plans"></div>
export function Block({ name, slug }) {
  const p = pages[slug] || {};
  if (name === "plans") return <section className="blk alt" id="plans"><div className="head"><span className="eyebrow">الباقات</span><h2 className="h2">باقات AutoPilot</h2></div><Pricing /></section>;
  if (name === "templates") return <section className="blk alt"><Templates /></section>;
  if (name === "hrsearch") return <section className="blk alt" id="hr"><HrSearch /></section>;
  if (name === "packages" && p.packages) return (
    <section className="blk alt"><div className="head"><span className="eyebrow">الباقات</span><h2 className="h2">اختر ما يناسبك</h2></div>
      <div className="pkgs">{p.packages.map((k) => (
        <article key={k.name} className={"pkg" + (k.badge ? " feat" : "")}>{k.badge && <span className="tg">{k.badge}</span>}<h3>{k.name}</h3><div className="pr"><Price aed={k.price} sku={k.sku} /></div>
          <ul>{k.list.map((x) => <li key={x}>{x}</li>)}</ul>{k.sku && <Link href={`/checkout/${k.sku}`} className="btn clay" style={{ marginTop: "1rem", width: "100%" }}>اطلب الآن</Link>}</article>))}</div></section>);
  if (name === "prices" && p.prices) return (
    <section className="blk alt"><div className="head"><span className="eyebrow">الأسعار</span><h2 className="h2">{p.prices.title}</h2></div>
      <div className="pkgs">{p.prices.rows.map(([n, v, t, sku]) => (
        <article key={n} className="pkg"><span className="tg">{t}</span><h3>{n}</h3><div className="pr"><Price aed={v} sku={sku} /></div>{sku && <Link href={`/checkout/${sku}`} className="btn clay" style={{ marginTop: "1rem", width: "100%" }}>اطلب الآن</Link>}</article>))}</div>
      {p.prices.addons && <p className="note" style={{ marginTop: "1.2rem" }}>إضافات: {p.prices.addons.map(([n, v]) => `${n} ${v}`).join(" · ")} (بالدرهم)</p>}</section>);
  return null;
}
export function Body({ html, slug }) {
  const parts = String(html || "").split(/<div data-block="(\w+)"><\/div>/);
  return <>{parts.map((x, i) => i % 2 ? <Block key={i} name={x} slug={slug} /> : x.trim() ? <div key={i} className="prose" dangerouslySetInnerHTML={{ __html: x }} /> : null)}</>;
}
