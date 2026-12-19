import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import MobileBar from "@/components/MobileBar";
import HideOnAdmin from "@/components/SiteChrome";
import Tracker from "@/components/Tracker";
import Consent from "@/components/Consent";
import Banners from "@/components/Banners";
import { RefCapture, CouponPopup } from "@/components/Extras";
import { CurrencyProvider } from "@/components/Currency";
import { waLink } from "@/lib/content";
import { siteData, themeCss } from "@/lib/site";

export const dynamic = "force-dynamic";
const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://thecvwarehouse.com";

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "مستودع السير الذاتية | تقديم آلي على وظائف الخليج", template: "%s | مستودع السير الذاتية" },
  description: "ارفع سيرتك الذاتية مرة واحدة ونتولّى التقديم على وظائف الإمارات والسعودية وقطر — أتمتة كاملة بمراجعة مستشارين بشريين.",
  openGraph: { type: "website", locale: "ar_AE", siteName: "مستودع السير الذاتية", url: SITE },
  alternates: { canonical: "/" },
};
export const viewport = { themeColor: "#0878B8", width: "device-width", initialScale: 1 };

const EMPTY = { s: {}, t: {}, menu: [], foot: [], banners: [], posts: {} };
export default async function RootLayout({ children }) {
  const site = await siteData().catch(() => EMPTY);
  const s = site.s || {}; const css = themeCss(s);
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap" />
        {css && <style dangerouslySetInnerHTML={{ __html: css }} />}
      </head>
      <body>
        <CurrencyProvider>
          <HideOnAdmin><Banners site={site} pos="topbar" /><Header site={{ menu: site.menu, name: s.site_name, logo: s.show_logo === "1" ? s.logo_url : "", wa: waLink(undefined, s.whatsapp || undefined), posts: site.posts }} /></HideOnAdmin>
          <main>{children}</main>
          <HideOnAdmin><Banners site={site} pos="footer" /><Footer site={site} /></HideOnAdmin>
          <HideOnAdmin>
            <a className="wa" href={waLink(undefined, s.whatsapp || undefined)} target="_blank" rel="noopener noreferrer" aria-label="واتساب">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.700-5.300A8.400 8.400 0 1 1 21 11.500Z"/></svg>
              <span>تحدّث مع خبير</span>
            </a>
            <MobileBar />
            <CouponPopup />
          </HideOnAdmin>
          <Reveal />
          <RefCapture />
          <Tracker />
          <Consent gdpr={s.gdpr_enabled !== "0" && !!(s.ga_id || s.adsense_id)} text={s.gdpr_text} ga={s.ga_id} adsense={s.adsense_id} head={s.custom_head} body={s.custom_body} />
        </CurrencyProvider>
      </body>
    </html>
  );
}
