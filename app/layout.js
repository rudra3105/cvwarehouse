import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Reveal from "@/components/Reveal";
import MobileBar from "@/components/MobileBar";
import { RefCapture, CouponPopup } from "@/components/Extras";
import { CurrencyProvider } from "@/components/Currency";
import { waLink } from "@/lib/content";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://thecvwarehouse.com";

export const metadata = {
  metadataBase: new URL(SITE),
  title: { default: "مستودع السير الذاتية | تقديم آلي على وظائف الخليج", template: "%s | مستودع السير الذاتية" },
  description: "ارفع سيرتك الذاتية مرة واحدة ونتولّى التقديم على وظائف الإمارات والسعودية وقطر — أتمتة كاملة بمراجعة مستشارين بشريين.",
  openGraph: { type: "website", locale: "ar_AE", siteName: "مستودع السير الذاتية", url: SITE },
  alternates: { canonical: "/" },
};
export const viewport = { themeColor: "#0878B8", width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;500;600;700&display=swap"
        />
      </head>
      <body>
        <CurrencyProvider>
          <Header />
          <main>{children}</main>
          <Footer />
          <a className="wa" href={waLink()} target="_blank" rel="noopener noreferrer" aria-label="واتساب">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.4 8.4 0 0 1-12.4 7.4L3 20.5l1.700-5.300A8.400 8.400 0 1 1 21 11.500Z"/></svg>
            <span>تحدّث مع خبير</span>
          </a>
          <MobileBar />
          <Reveal />
          <RefCapture />
          <CouponPopup />
        </CurrencyProvider>
      </body>
    </html>
  );
}
