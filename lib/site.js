// Cached, non-secret site data used by the public layout (settings, editable texts, CMS menu pages, banners).
import { unstable_cache, revalidateTag } from "next/cache";
import { q } from "./db";

const PUBLIC_KEYS = ["site_name", "color_blue", "color_green", "logo_url", "show_logo", "ga_id", "adsense_id", "gdpr_enabled", "gdpr_text", "custom_head", "custom_body", "contact_email", "contact_phone", "whatsapp", "social_linkedin", "social_youtube", "social_instagram", "social_x", "invoice_prefix"];

export const siteData = unstable_cache(async () => {
  const [st, tx, pages, banners, hasPosts] = await Promise.all([
    q("SELECT key,value FROM settings WHERE key = ANY($1::text[])", [PUBLIC_KEYS]),
    q("SELECT key,value FROM texts"),
    q("SELECT slug,title,in_menu,in_footer FROM cms_pages WHERE active AND (in_menu OR in_footer) ORDER BY sort,id"),
    q("SELECT id,position,text,image,url,code FROM banners WHERE active ORDER BY sort,id"),
    q("SELECT type, COUNT(*)::int AS n FROM posts WHERE status='published' GROUP BY type"),
  ]);
  return {
    s: Object.fromEntries(st.map((r) => [r.key, r.value])),
    t: Object.fromEntries(tx.map((r) => [r.key, r.value])),
    menu: pages.filter((p) => p.in_menu), foot: pages.filter((p) => p.in_footer),
    banners, posts: Object.fromEntries(hasPosts.map((r) => [r.type, r.n])),
  };
}, ["site-data-v1"], { revalidate: 60, tags: ["site"] });

export const bust = () => { try { revalidateTag("site"); } catch {} };
export const T = (site, key, fallback) => (site?.t?.[key] ? site.t[key] : fallback);

// Editable text keys shown in Admin → Texts & Titles
export const TEXT_KEYS = [
  ["Home page", [["home.over", "Hero eyebrow", "الإمارات · السعودية · قطر"], ["home.title", "Hero title (use [[word]] to highlight)", "تقديمات وظيفية [[مؤتمتة]] بالكامل"], ["home.lead", "Hero paragraph", "ارفع سيرتك الذاتية مرة واحدة، ويتولّى المحرّك التقديم يومياً على أكثر من 30 موقع توظيف خليجي — ويراجع مستشارون بشريون ملفّك قبل أي إرسال."], ["home.cta1", "Primary button", "اختر باقتك"], ["home.cta2", "Secondary button", "تحدّث مع خبير مهني"]]],
  ["Footer", [["footer.about", "Footer description", "برمجيات تتقدّم نيابةً عنك ومستشارون يعرفون سوق التوظيف الخليجي: أتمتة التقديم، توزيع السير، وكتابة احترافية."], ["footer.disclaimer", "Footer disclaimer", "لا يمكن لأي جهة ضمان الحصول على وظيفة."]]],
  ["Page titles (SEO)", [["seo.home", "Home title", ""], ["seo.home.desc", "Home description", ""], ["seo.pricing", "Pricing title", "الأسعار"], ["seo.faq", "FAQ title", "الأسئلة الشائعة"], ["seo.contact", "Contact title", "تواصل معنا"], ["seo.jobs", "Find jobs title", "ابحث عن وظيفة"], ["seo.blog", "Blog title", "المدوّنة"], ["seo.news", "News title", "الأخبار"], ["seo.courses", "Courses title", "الدورات التدريبية"]]],
  ["Job board", [["jobs.title", "Find jobs heading", "ابحث عن وظيفة"], ["jobs.lead", "Find jobs sub-heading", "صفّ حسب القطاع والمدينة والنوع والمهارات. التقديم يتطلب تسجيل الدخول كمرشح."], ["post.title", "Post job heading", "انشر وظيفة مجاناً"]]],
];

const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
export function shade(hex, amt) { // amt -1..1 (negative darkens)
  const m = /^#?([0-9a-f]{6})$/i.exec(hex || ""); if (!m) return hex; const n = parseInt(m[1], 16);
  const f = (v) => clamp(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt);
  return "#" + [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => f(v).toString(16).padStart(2, "0")).join("");
}
export function themeCss(s) {
  const b = /^#[0-9a-f]{6}$/i.test(s.color_blue || "") ? s.color_blue : "#0878B8", g = /^#[0-9a-f]{6}$/i.test(s.color_green || "") ? s.color_green : "#088848";
  if (b.toLowerCase() === "#0878b8" && g.toLowerCase() === "#088848") return "";
  return `:root{--blue:${b};--blue-d:${shade(b, -0.2)};--green:${g};--green-d:${shade(g, -0.2)};--ok:${g};--soft:${shade(b, 0.88)};--grad:linear-gradient(100deg,${b} 0%,${shade(g, 0.12)} 60%,${g} 100%)}`;
}
