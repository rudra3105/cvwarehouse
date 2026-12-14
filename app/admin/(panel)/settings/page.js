import { getSetting, getSecret, SECRET_KEYS } from "@/lib/settings";
import { settingsSave } from "@/lib/admin-actions";
import { PROVIDERS } from "@/lib/oauth";
export const dynamic = "force-dynamic";
const Secret = async ({ k, label, help }) => {
  const has = !!(await getSecret(k));
  return <label>{label} {has && <span className="badge g">محفوظ</span>}<input name={k} type="password" dir="ltr" autoComplete="off" placeholder={has ? "اتركه فارغاً للإبقاء على القيمة الحالية" : "الصق المفتاح هنا"} />{help && <small className="note">{help}</small>}</label>;
};
const Text = async ({ k, label, ph, def = "", help, type = "text" }) => <label>{label}<input name={k} type={type} defaultValue={await getSetting(k, def)} placeholder={ph} dir={type === "number" || ph?.startsWith("http") ? "ltr" : undefined} />{help && <small className="note">{help}</small>}</label>;
const Check = async ({ k, label, def = "0" }) => <label className="chk"><input type="hidden" name={"_has_" + k} value="1" /><input type="checkbox" name={k} defaultChecked={(await getSetting(k, def)) === "1"} /><span>{label}</span></label>;
export default async function Page() {
  const origin = process.env.NEXT_PUBLIC_SITE_URL || "https://YOUR-DOMAIN";
  return (<><h1>الإعدادات والدفع</h1>
    <form action={settingsSave} className="form" style={{ maxWidth: 820 }}>
      <h2>الدفع</h2>
      <p className="note">الصق المفتاح وسيعمل الدفع فوراً بلا إعادة نشر. تُخزَّن المفاتيح مشفّرة في قاعدة البيانات.</p>
      <Secret k="stripe_secret" label="Stripe Secret Key (sk_live_… أو sk_test_…)" help="يكفي هذا المفتاح لتشغيل الدفع، ويتحقق الموقع من الدفعة عند عودة العميل." />
      <Secret k="stripe_webhook_secret" label="Stripe Webhook Signing Secret (اختياري، موصى به)" help={`أضف في Stripe ← Developers ← Webhooks نقطة النهاية ${origin}/api/webhooks/stripe للحدث checkout.session.completed.`} />
      <Secret k="tap_secret" label="Tap Payments Secret Key (sk_live_… أو sk_test_…)" help="بوابة خليجية: بطاقات ومدى وApple Pay." />
      <Text k="charge_currency" label="عملة التحصيل" def="AED" ph="AED" help="الأسعار الأساسية بالدرهم؛ تُحوَّل إلى هذه العملة بأسعار تقريبية مضمّنة. اترك AED للدقة." />
      <Check k="pay_manual" label="تفعيل الدفع اليدوي (تحويل بنكي/واتساب) وتأكيده من لوحة الطلبات" def="1" />
      <Text k="manual_label" label="اسم وسيلة الدفع اليدوي" ph="تحويل بنكي أو دفع عبر واتساب" />
      <label>تعليمات الدفع اليدوي (تظهر بعد الطلب)<textarea name="manual_instructions" rows={3} defaultValue={await getSetting("manual_instructions")} placeholder="اسم البنك، IBAN، اسم المستفيد…" /></label>
      <h2>البريد (Resend)</h2>
      <Secret k="resend_key" label="Resend API Key" help="لإرسال رموز التفعيل واستعادة كلمة المرور وإشعارات الطلبات. بدونه تُفعَّل الحسابات فوراً." />
      <Text k="mail_from" label="عنوان المُرسِل" ph="CV Warehouse <noreply@yourdomain.com>" />
      <Text k="admin_notify_email" label="بريد إشعارات الإدارة" ph="you@company.com" type="email" />
      <h2>الدخول الاجتماعي</h2>
      <p className="note">أنشئ تطبيق OAuth لدى كل مزوّد، واستخدم رابط الرجوع: <b dir="ltr">{origin}/api/auth/oauth/&lt;provider&gt;/callback</b> (google / facebook / linkedin / x).</p>
      {Object.entries(PROVIDERS).map(([k, P]) => (<div className="row" key={k}><Text k={`${k}_id`} label={`${P.name} Client ID`} ph="" /><Secret k={`${k}_secret`} label={`${P.name} Client Secret`} /></div>))}
      <h2>المتجر والعمولات</h2>
      <div className="row"><Text k="commission_percent" label="نسبة عمولة الشركاء %" def="25" type="number" /><Text k="referral_goal" label="عدد الإحالات لمكافأة «أحِل واكسب»" def="5" type="number" /></div>
      <div className="row"><Text k="coupon_percent" label="نسبة كوبون الترحيب %" def="10" type="number" /><Text k="hr_open_pack" label="عدد رسائل البريد في حزمة «فتح البريد»" def="25" type="number" /></div>
      <Check k="coupon_popup" label="إظهار نافذة كوبون الخصم للزوار الجدد" def="1" />
      <Check k="auto_approve_jobs" label="اعتماد الوظائف المنشورة تلقائياً دون مراجعة" />
      <button className="btn clay">حفظ الإعدادات</button>
    </form></>);
}
