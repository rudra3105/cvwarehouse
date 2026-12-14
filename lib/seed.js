// Default catalogue (editable later in Admin → Products). Runs only for empty tables.
const P = (sku, name, price, kind, intake, descr = "", sort = 100, meta = {}) => ({ sku, name, price, kind, intake, descr, sort, meta });
export const PRODUCTS = [
  P("autopilot-lite", "AutoPilot Lite (شهر)", 250, "autopilot", "campaign", "تقديم آلي على الوظائف لمدة شهر", 10, { months: 1 }),
  P("autopilot-2m", "AutoPilot (شهرين)", 450, "autopilot", "campaign", "كل مزايا Lite مع مراجعة مستشار", 11, { months: 2 }),
  P("autopilot-3m", "Unfair Advantage (3 أشهر)", 799, "autopilot", "campaign", "الباقة الأكثر رواجاً", 12, { months: 3 }),
  P("autopilot-inner", "Inner Circle (6 أشهر)", 5000, "autopilot", "campaign", "مستشار مخصص وكل المزايا", 13, { months: 6 }),
  P("cvd-gcc", "توزيع السيرة: دول الخليج", 500, "service", "cv", "إرسال سيرتك إلى جهات التوظيف في الخليج", 20),
  P("cvd-uae", "توزيع السيرة: الإمارات", 400, "service", "cv", "إرسال سيرتك إلى جهات التوظيف في الإمارات", 21),
  P("cvd-combo", "كتابة السيرة + توزيع الإمارات", 850, "service", "cv", "حزمة مخفّضة", 22),
  P("addon-review", "مراجعة السيرة", 100, "service", "cv", "", 30),
  P("addon-interview", "التحضير للمقابلة", 500, "service", "brief", "", 31),
  P("addon-salary", "دليل الرواتب", 75, "service", "brief", "", 32),
  P("resume-diagnosis", "تشخيص السيرة", 249, "service", "cv", "", 40),
  P("resume-rewrite", "إعادة كتابة كاملة للسيرة", 500, "service", "cv", "", 41),
  P("resume-reposition", "إعادة التموضع المهني", 899, "service", "cv", "", 42),
  P("cover-single", "رسالة تغطية واحدة", 100, "service", "cv", "", 50),
  P("cover-suite", "حزمة التقديم الكاملة (سيرة + رسالة)", 500, "service", "cv", "", 51),
  P("linkedin-basic", "LinkedIn Basic", 300, "service", "brief", "", 60),
  P("linkedin-viral", "LinkedIn Go Viral", 1000, "service", "brief", "", 61),
  P("recruiter-ready", "Recruiter-Ready", 300, "service", "brief", "", 62),
  P("recruiter-exec", "Executive Access", 1000, "service", "brief", "", 63),
  P("hr-search", "جهات اتصال HR: البحث", 99, "hr_search", "none", "وصول للبحث وعرض النتائج", 70),
  P("hr-open", "جهات اتصال HR: فتح البريد", 249, "hr_open", "none", "حزمة لفتح بريد العمل (العدد من الإعدادات)", 71),
  P("featured-job", "إعلان وظيفة مميّز", 150, "job_featured", "none", "يظهر في أعلى النتائج", 80),
  P("template-signature", "قالب Signature", 180, "service", "none", "قالبان بتصميم Signature", 90),
];
const FREE = [
  ["Clean Badge", "clean"], ["Clean Column", "clean"], ["Clean Frame", "clean"], ["Clean Grid", "clean"], ["Clean Header", "clean"], ["Clean Icon", "clean"],
  ["Clean Line", "clean"], ["Clean Margin", "clean"], ["Clean Mono", "clean"], ["Clean Split", "clean"], ["Clean Type", "clean"], ["Clean White", "clean"],
  ["Modern Blue Diamond", "modern"], ["Modern Blue Halftone", "modern"], ["Modern Forest Arc", "modern"], ["Modern Magenta Grid Band", "modern"],
  ["Modern Navy Block", "modern"], ["Modern Navy Grid Band", "modern"], ["Modern Olive Band", "modern"], ["Modern Orange Band", "modern"],
  ["Modern Pearl Edge", "modern"], ["Modern Silver Edge", "modern"], ["Modern Teal Swirl", "modern"], ["Modern Yellow Band", "modern"],
];
const COLORS = { Badge: "0878B8", Column: "1F3A5F", Frame: "333333", Grid: "0E7C7B", Header: "2B2D42", Icon: "088848", Line: "555555", Margin: "7A5C2E", Mono: "111111", Split: "3D5A80", Type: "6B2D5C", White: "444444", "Blue Diamond": "1D5FD1", "Blue Halftone": "2B7DE9", "Forest Arc": "1E6B3A", "Magenta Grid Band": "B5179E", "Navy Block": "14213D", "Navy Grid Band": "1B2A49", "Olive Band": "6B7A1F", "Orange Band": "E8710A", "Pearl Edge": "8D8D8D", "Silver Edge": "6C757D", "Teal Swirl": "0F8B8D", "Yellow Band": "C9A200" };

export async function seed(q) {
  const [{ n }] = await q("SELECT COUNT(*)::int AS n FROM products");
  if (!n) for (const p of PRODUCTS) await q("INSERT INTO products(sku,name,descr,price_aed,kind,intake,sort,meta) VALUES($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT DO NOTHING", [p.sku, p.name, p.descr, p.price, p.kind, p.intake, p.sort, JSON.stringify(p.meta)]);
  const [{ t }] = await q("SELECT COUNT(*)::int AS t FROM templates");
  if (!t) for (let i = 0; i < FREE.length; i++) {
    const [name, grp] = FREE[i]; const key = name.replace(/^(Clean|Modern) /, "");
    await q("INSERT INTO templates(slug,name,tier,grp,config) VALUES($1,$2,'free',$3,$4) ON CONFLICT DO NOTHING", [name.toLowerCase().replace(/\s+/g, "-"), name, grp, JSON.stringify({ layout: i % 4, color: COLORS[key] || "0878B8", modern: grp === "modern" })]);
  }
  const s = [["site_name", "مستودع السير الذاتية"], ["charge_currency", "AED"], ["hr_open_pack", "25"], ["commission_percent", "25"], ["coupon_percent", "10"], ["coupon_popup", "1"], ["pay_manual", "1"], ["referral_goal", "5"]];
  for (const [k, v] of s) await q("INSERT INTO settings(key,value) VALUES($1,$2) ON CONFLICT (key) DO NOTHING", [k, v]);
}
