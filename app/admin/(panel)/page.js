import Link from "next/link";
import { one, q } from "@/lib/db";
import { providers } from "@/lib/pay";
import { enabledProviders } from "@/lib/oauth";
import { mailEnabled } from "@/lib/mail";
export const dynamic = "force-dynamic";
export default async function Page() {
  const [st, rev, recent, prov, oauth, mail] = await Promise.all([
    one(`SELECT (SELECT COUNT(*)::int FROM orders WHERE status='paid') paid, (SELECT COUNT(*)::int FROM orders WHERE status='pending') pending,
         (SELECT COUNT(*)::int FROM users) users, (SELECT COUNT(*)::int FROM jobs WHERE status='pending') jobs_p, (SELECT COUNT(*)::int FROM leads WHERE status='new') leads,
         (SELECT COUNT(*)::int FROM campaigns WHERE status='pending') camp`),
    one("SELECT COALESCE(SUM(amount_aed-discount_aed),0) AS total, COALESCE(SUM(CASE WHEN paid_at > now() - interval '30 days' THEN amount_aed-discount_aed END),0) AS m FROM orders WHERE status='paid'"),
    q("SELECT id,title,email,status,amount_aed,discount_aed,created_at FROM orders ORDER BY id DESC LIMIT 8"),
    providers(), enabledProviders(), mailEnabled(),
  ]);
  const todo = [
    !prov.some((p) => p.id !== "manual") && ["فعّل الدفع الإلكتروني: الصق مفتاح Stripe أو Tap", "/admin/settings"],
    !mail && ["فعّل البريد (Resend) لإرسال رموز التفعيل والإشعارات", "/admin/settings"],
    st.jobs_p > 0 && [`${st.jobs_p} وظيفة بانتظار الموافقة`, "/admin/jobs"],
    st.pending > 0 && [`${st.pending} طلب بانتظار الدفع`, "/admin/orders"],
    st.camp > 0 && [`${st.camp} حملة AutoPilot بحاجة إلى إعداد`, "/admin/campaigns"],
  ].filter(Boolean);
  return (<>
    <h1>لوحة الإدارة</h1>
    <div className="facts"><div><b className="num">{Number(rev.total).toFixed(0)}</b><span>إجمالي المبيعات (AED)</span></div><div><b className="num">{Number(rev.m).toFixed(0)}</b><span>آخر 30 يوماً</span></div><div><b className="num">{st.paid}</b><span>طلبات مدفوعة</span></div><div><b className="num">{st.users}</b><span>مستخدمون</span></div></div>
    <h2>مهام</h2>
    {todo.length ? <ul className="pts">{todo.map(([t, h]) => <li key={t}><Link href={h} style={{ color: "var(--blue)" }}>{t}</Link></li>)}</ul> : <p className="note">لا مهام معلّقة.</p>}
    <h2>الحالة</h2>
    <p>الدفع: {prov.map((p) => <span className="badge g" key={p.id} style={{ marginInlineEnd: 6 }}>{p.id}</span>)} · الدخول الاجتماعي: {oauth.length ? oauth.map((p) => <span className="badge g" key={p} style={{ marginInlineEnd: 6 }}>{p}</span>) : <span className="badge y">غير مفعّل</span>} · البريد: <span className={"badge " + (mail ? "g" : "y")}>{mail ? "مفعّل" : "غير مفعّل"}</span></p>
    <h2>آخر الطلبات</h2>
    <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>الخدمة</th><th>العميل</th><th>المبلغ</th><th>الحالة</th></tr></thead><tbody>{recent.map((o) => <tr key={o.id}><td className="num">{o.id}</td><td>{o.title}</td><td dir="ltr">{o.email}</td><td className="num">{Number(o.amount_aed) - Number(o.discount_aed)}</td><td>{o.status}</td></tr>)}</tbody></table></div>
  </>);
}
