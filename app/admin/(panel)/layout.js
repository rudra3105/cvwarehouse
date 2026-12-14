import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { dbKind } from "@/lib/db";
import { Logout } from "@/components/AccountBits";
export const dynamic = "force-dynamic";
export const metadata = { title: "لوحة الإدارة", robots: { index: false, follow: false } };
const NAV = [["", "الرئيسية"], ["orders", "الطلبات"], ["customers", "العملاء"], ["products", "المنتجات والأسعار"], ["coupons", "الكوبونات"], ["jobs", "الوظائف"], ["hr", "جهات HR"], ["templates", "القوالب"], ["campaigns", "حملات AutoPilot"], ["affiliates", "الشركاء"], ["leads", "الرسائل"], ["testimonials", "الآراء"], ["settings", "الإعدادات والدفع"]];
export default async function Layout({ children }) {
  await requireAdmin();
  const kind = await dbKind();
  return (
    <div className="adm">
      <nav className="adm-nav" aria-label="الإدارة">{NAV.map(([h, l]) => <Link key={h} href={`/admin/${h}`}>{l}</Link>)}<span style={{ marginInlineStart: "auto" }}><Logout /></span></nav>
      <div className="wrap adm-main">
        {kind !== "postgres" && <div className="warnbar"><b>تنبيه:</b> قاعدة البيانات الدائمة غير موصولة بعد، فالبيانات {kind === "memory" ? "ستضيع عند إعادة تشغيل الخادم" : "تُحفظ محلياً فقط"}. في Vercel: Storage ← Create ← Neon (نقرة واحدة)، ثم أعد النشر.</div>}
        {children}
      </div>
    </div>
  );
}
