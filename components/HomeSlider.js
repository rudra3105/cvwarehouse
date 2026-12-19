"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
export default function HomeSlider({ slides }) {
  const [i, setI] = useState(0); const n = slides.length;
  useEffect(() => { if (n < 2) return; const t = setInterval(() => setI((x) => (x + 1) % n), 6000); return () => clearInterval(t); }, [n]);
  if (!n) return null;
  return (
    <section className="slider" aria-roledescription="carousel"><div className="wrap">
      <div className="sl-view">{slides.map((s, k) => (
        <article key={s.id} className={"sl " + (s.tone || "blue") + (k === i ? " on" : "")} aria-hidden={k !== i} style={s.image ? { backgroundImage: `linear-gradient(90deg,rgba(11,17,23,.72),rgba(11,17,23,.25)),url(${s.image})` } : undefined}>
          <div><h2>{s.title}</h2>{s.subtitle && <p>{s.subtitle}</p>}{s.cta_label && s.cta_url && <Link href={s.cta_url} className="btn sm" tabIndex={k === i ? 0 : -1}>{s.cta_label}</Link>}</div>
        </article>))}</div>
      {n > 1 && <div className="sl-dots">{slides.map((s, k) => <button key={s.id} aria-label={`شريحة ${k + 1}`} className={k === i ? "on" : ""} onClick={() => setI(k)} />)}</div>}
    </div></section>
  );
}
