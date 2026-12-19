import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { Profile, Logout, ClaimReward } from "@/components/AccountBits";
import { PrivacyBits } from "@/components/PublicForms";
export const dynamic = "force-dynamic";
export const metadata = { title: "حسابي", robots: { index: false } };
const WS = { new: "جديد", in_progress: "قيد التنفيذ", delivered: "تم التسليم" };
const ST = { pending: "بانتظار الدفع", paid: "مدفوع", failed: "فشل", refunded: "مسترد" };
export default async function Page() {
  const u = await requireUser();
  const [orders, camps, ent, refs, claim] = await Promise.all([
    q("SELECT * FROM orders WHERE user_id=$1 OR email=$2 ORDER BY id DESC", [u.id, u.email]),
    q("SELECT c.*, o.title FROM campaigns c LEFT JOIN orders o ON o.id=c.order_id WHERE c.user_id=$1 ORDER BY c.id DESC", [u.id]),
    q("SELECT kind, SUM(qty)::int AS qty FROM entitlements WHERE user_id=$1 GROUP BY kind", [u.id]),
    q("SELECT * FROM referrals WHERE ref_code=$1 ORDER BY id DESC", [u.ref_code]),
    q("SELECT * FROM reward_claims WHERE user_id=$1 ORDER BY id DESC", [u.id]),
  ]);
  const files = await q("SELECT id,name,order_id,kind FROM files WHERE owner_id=$1 AND kind='deliverable' ORDER BY id DESC", [u.id]);
  const logs = camps.length ? await q("SELECT * FROM campaign_logs WHERE campaign_id = ANY($1::int[]) ORDER BY at DESC LIMIT 100", [camps.map((c) => c.id)]) : [];
  const goal = parseInt(await getSetting("referral_goal", "5"), 10);
  const pct = await getSetting("commission_percent", "25");
  const uniq = new Set(refs.map((r) => r.referred_email)).size;
  const earn = refs.reduce((a, r) => a + Number(r.commission_aed), 0);
  const paidOut = refs.filter((r) => r.status === "paid").reduce((a, r) => a + Number(r.commission_aed), 0);
  const hasSearch = ent.find((e) => e.kind === "hr_search"), credits = ent.find((e) => e.kind === "hr_open")?.qty || 0;
  const used = (await one("SELECT COUNT(*)::int AS n FROM hr_opened WHERE user_id=$1", [u.id])).n;
  const site = process.env.NEXT_PUBLIC_SITE_URL || "";
  return (
    <>
      <section className="phead"><div className="wrap"><h1>أهلاً {u.name || u.email}</h1><p>{u.email} · {u.role === "employer" ? "صاحب عمل" : "باحث عن عمل"}</p><div style={{ display: "flex", gap: ".6rem", marginTop: "1rem", flexWrap: "wrap" }}>{u.role === "admin" && <Link className="btn sm" href="/admin">لوحة الإدارة</Link>}{(u.role === "employer" || u.role === "admin") && <Link className="btn sm" href="/account/jobs">وظائفي والمتقدمون</Link>}<Link className="btn sm ghost" href="/pricing">اطلب خدمة</Link><Logout /></div></div></section>
      <section className="sec"><div className="wrap acc">
        <div>
          {u.role !== "employer" && <p className="doc"><Link className="btn clay" href="/account/autopilot">AutoPilot — تقديم آلي على الوظائف</Link></p>}
          <h2 className="h2" style={{ fontSize: "1.4rem" }}>طلباتي</h2>
          {orders.length === 0 ? <p className="note">لا طلبات بعد. <Link href="/pricing" style={{ color: "var(--blue)" }}>تصفّح الباقات</Link></p> : (
            <div className="tscroll"><table className="tbl full"><thead><tr><th>#</th><th>الخدمة</th><th>المبلغ</th><th>الدفع</th><th>التنفيذ</th><th>الملفات</th></tr></thead><tbody>
              {orders.map((o) => (<tr key={o.id}><td className="num">{o.id}</td><td>{o.title}</td><td className="num">{Number(o.amount_aed) - Number(o.discount_aed)} AED</td><td>{ST[o.status] || o.status}</td><td>{o.status === "paid" ? WS[o.work_status] || o.work_status : "—"}</td><td>{o.status === "paid" && <a href={`/invoice/${o.id}`} style={{ color: "var(--blue)", display: "block" }} target="_blank">الفاتورة</a>}{files.filter((f) => f.order_id === o.id).map((f) => <a key={f.id} href={`/api/files/${f.id}`} style={{ color: "var(--blue)", display: "block" }}>{f.name}</a>)}</td></tr>))}
            </tbody></table></div>)}

          {camps.length > 0 && (<><h2 className="h2" style={{ fontSize: "1.4rem", marginTop: "2rem" }}>حملات AutoPilot</h2>
            {camps.map((c) => (<div className="doc" key={c.id}><p><b>{c.title}</b> — الحالة: {c.status === "pending" ? "قيد الإعداد" : c.status === "active" ? "نشطة" : c.status}</p><p className="note">المسميات: {c.data?.titles || "—"} · الدول: {c.data?.countries || "—"}</p>
              <div className="tscroll"><table className="tbl full"><thead><tr><th>التاريخ</th><th>الجهة</th><th>الوظيفة</th><th>الطريقة</th><th>الحالة</th></tr></thead><tbody>
                {logs.filter((l) => l.campaign_id === c.id).map((l) => (<tr key={l.id}><td className="num">{new Date(l.at).toLocaleDateString("en-GB")}</td><td>{l.company}</td><td>{l.title}</td><td>{l.method}</td><td>{l.status}</td></tr>))}
                {!logs.some((l) => l.campaign_id === c.id) && <tr><td colSpan={5} className="note">لم تُسجَّل طلبات بعد.</td></tr>}
              </tbody></table></div></div>))}</>)}

          {(hasSearch || credits > 0) && <p className="doc"><Link className="btn" href="/hr-contacts">فتح بحث جهات الاتصال</Link> <span className="note">رصيد فتح البريد: {credits}. المفتوح حتى الآن: {used}</span></p>}

          <h2 className="h2" style={{ fontSize: "1.4rem", marginTop: "2rem" }}>الإحالات والعمولة ({pct}%)</h2>
          <div className="doc"><p>رابطك: <b dir="ltr">{site}/?ref={u.ref_code}</b></p>
            <div className="facts"><div><b className="num">{uniq}</b><span>إحالات مدفوعة</span></div><div><b className="num">{earn.toFixed(2)}</b><span>إجمالي العمولة (AED)</span></div><div><b className="num">{paidOut.toFixed(2)}</b><span>المدفوع لك</span></div><div><b className="num">{Math.min(uniq, goal)}/{goal}</b><span>مكافأة «أحِل واكسب»</span></div></div>
            {uniq >= goal && !claim.some((c) => c.status === "pending") && <ClaimReward />}
            {claim.map((c) => <p className="note" key={c.id}>طلب مكافأة ({c.choice === "cvd" ? "توزيع سيرة" : "شهر AutoPilot"}): {c.status === "approved" ? <>تمت الموافقة، رمز الخصم 100%: <b dir="ltr">{c.coupon}</b></> : "قيد المراجعة"}</p>)}
            <p className="note">تُدفع العمولة بعد اعتماد الإدارة. الإحالة الذاتية لا تُحتسب.</p></div>
        </div>
        <aside><h2 className="h2" style={{ fontSize: "1.4rem" }}>ملفي</h2><Profile u={u} />{u.role !== "admin" && <PrivacyBits />}</aside>
      </div></section>
    </>
  );
}
