"use client";
import Script from "next/script";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
// Cookie banner + consent-gated Analytics/AdSense + admin-defined custom code.
export default function Consent({ gdpr, text, ga, adsense, head, body }) {
  const [c, setC] = useState(gdpr ? "" : "all"); const path = usePathname() || ""; const admin = /^\/admin/.test(path);
  useEffect(() => { if (gdpr) { try { setC(localStorage.getItem("cvw_consent") || ""); } catch {} } }, [gdpr]);
  useEffect(() => {
    if (admin) return; const add = (html, where) => { if (!html) return; const f = document.createRange().createContextualFragment(html); const w = document.createElement("div"); w.dataset.custom = where; w.style.display = "none"; w.appendChild(f); (where === "head" ? document.head : document.body).appendChild(w); return w; };
    const a = add(head, "head"), b = add(body, "body"); return () => { a?.remove(); b?.remove(); };
  }, [head, body, admin]);
  const set = (v) => { try { localStorage.setItem("cvw_consent", v); } catch {} setC(v); };
  if (admin) return null;
  return (<>
    {c === "all" && ga && <><Script src={`https://www.googletagmanager.com/gtag/js?id=${ga}`} strategy="afterInteractive" /><Script id="ga-init" strategy="afterInteractive">{`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${ga.replace(/[^A-Za-z0-9-]/g, "")}');`}</Script></>}
    {c === "all" && adsense && <Script async src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${adsense}`} crossOrigin="anonymous" strategy="afterInteractive" />}
    {gdpr && !c && <div className="consent" role="dialog" aria-label="ملفات تعريف الارتباط"><p>{text}</p><div><button className="btn sm clay" onClick={() => set("all")}>أقبل الكل</button><button className="btn sm ghost" onClick={() => set("necessary")}>الضرورية فقط</button></div></div>}
  </>);
}
