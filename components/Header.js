"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect } from "react";
import { menuJobSeekers, menuEmployers, waLink, REF_SITE } from "@/lib/content";

function Drop({ label, items, path }) {
  const on = items.some(([h]) => path === h);
  return (
    <div className={"dd" + (on ? " on" : "")}>
      <button type="button" aria-haspopup="true">{label}<i aria-hidden="true" /></button>
      <div className="ddm">{items.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}</div>
    </div>
  );
}

export default function Header({ site = {} }) {
  const [open, setOpen] = useState(false);
  const path = usePathname();
  const [me, setMe] = useState(null);
  useEffect(() => { fetch("/api/me").then((r) => r.json()).then(setMe).catch(() => {}); }, [path]);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  return (
    <>
      <header className="hdr">
        <div className="wrap in">
          <Link href="/" className="logo">{site.logo ? <img src={site.logo} alt={site.name || ""} style={{ height: 34, width: "auto", display: "block" }} /> : (site.name || "مستودع السير الذاتية")}</Link>
          <nav className="nav" aria-label="القائمة الرئيسية">
            <Drop label="موارد الباحثين عن عمل" items={menuJobSeekers} path={path} />
            <Drop label="موارد أصحاب العمل" items={menuEmployers} path={path} />
            <Link href="/find-jobs" className={path === "/find-jobs" ? "on" : ""}>ابحث عن وظيفة</Link>
            <Link href="/post-job-free" className={path === "/post-job-free" ? "on" : ""}>انشر وظيفة مجاناً</Link>
            <Link href="/pricing" className={path === "/pricing" ? "on" : ""}>الأسعار</Link>
            {site.posts?.blog > 0 && <Link href="/blog" className={path.startsWith("/blog") ? "on" : ""}>المدوّنة</Link>}
            {(site.menu || []).map((p) => <Link key={p.slug} href={`/${p.slug}`} className={path === "/" + p.slug ? "on" : ""}>{p.title}</Link>)}
          </nav>
          <div className="act">
            <a href={REF_SITE} className="lang hide-m" hrefLang="en" title="English version">EN | <b>عربي</b></a>
            {me ? (<><Link href={me.role === "admin" ? "/admin" : "/account"} className="btn clay sm hide-m">{me.role === "admin" ? "لوحة الإدارة" : "حسابي"}</Link></>) : (<><Link href="/sign-in" className="btn ghost sm hide-m">دخول</Link><Link href="/register" className="btn clay sm hide-m">تسجيل</Link></>)}
            <button className="burger" aria-label="القائمة" aria-expanded={open} onClick={() => setOpen(!open)}><span /></button>
          </div>
        </div>
      </header>
      <nav className={"mnav" + (open ? " open" : "")} aria-label="قائمة الجوال">
        <h5>موارد الباحثين عن عمل</h5>
        {menuJobSeekers.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}
        <h5>موارد أصحاب العمل</h5>
        {menuEmployers.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}
        <h5>المزيد</h5>
        <Link href="/find-jobs">ابحث عن وظيفة</Link>
        <Link href="/post-job-free">انشر وظيفة مجاناً</Link>
        <Link href="/pricing">الباقات والأسعار</Link>
        {site.posts?.blog > 0 && <Link href="/blog">المدوّنة</Link>}
        {(site.menu || []).map((p) => <Link key={p.slug} href={`/${p.slug}`}>{p.title}</Link>)}
        {me ? <Link href={me.role === "admin" ? "/admin" : "/account"}>{me.role === "admin" ? "لوحة الإدارة" : "حسابي"}</Link> : <><Link href="/sign-in">تسجيل الدخول</Link><Link href="/register">إنشاء حساب</Link></>}
        <a href={site.wa || waLink()} target="_blank" rel="noopener noreferrer">واتساب</a>
        <a href={REF_SITE} hrefLang="en">English</a>
      </nav>
    </>
  );
}
