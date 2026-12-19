import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
import { jobTypes } from "@/lib/jobs";
import { autopilotAllowed } from "@/lib/autopilot";
import AutopilotForm from "@/components/AutopilotForm";
export const dynamic = "force-dynamic";
export const metadata = { title: "AutoPilot — التقديم الآلي", robots: { index: false } };
const ST = { applied: "قُدِّم", manual: "قدّم يدوياً", skipped: "تخطّي" };
export default async function Page() {
  const u = await requireUser();
  const ok = await autopilotAllowed(u);
  const [p, cats] = ok ? await Promise.all([one("SELECT * FROM autopilot WHERE user_id=$1", [u.id]), q("SELECT name FROM categories WHERE active ORDER BY sort,name")]) : [null, []];
  const hasCv = !!(p?.cv_file || (ok && (await one("SELECT 1 AS x FROM files WHERE owner_id=$1 AND kind='cv'", [u.id]))));
  const log = ok ? await q("SELECT m.*, j.title, j.company, j.apply_target FROM autopilot_matches m JOIN jobs j ON j.id=m.job_id WHERE m.user_id=$1 ORDER BY m.id DESC LIMIT 100", [u.id]) : [];
  return (<><section className="phead"><div className="wrap"><h1>AutoPilot — التقديم الآلي</h1><p>حدّد ما تبحث عنه مرة واحدة، ونقدّم نيابةً عنك على الوظائف المطابقة في المنصة.</p></div></section>
    <section className="sec"><div className="wrap">
      {!ok ? <div className="form"><h2>AutoPilot ضمن باقات الاشتراك</h2><p className="note">فعّل باقة AutoPilot وسنقدّم لك تلقائياً على الوظائف المطابقة لمواصفاتك.</p><Link className="btn clay" href="/pricing">عرض الباقات</Link></div> : (<>
        <AutopilotForm p={p} cats={cats.map((c) => c.name)} types={jobTypes} hasCv={hasCv} />
        <h2 className="h2" style={{ fontSize: "1.4rem", marginTop: "2rem" }}>السجل</h2>
        <p className="note">الوظائف التي تحيل إلى موقع خارجي لا يمكن التقديم عليها آلياً — نضعها هنا مع الرابط لتُكمل بنفسك.</p>
        <div className="tscroll"><table className="tbl full"><thead><tr><th>التاريخ</th><th>الوظيفة</th><th>الشركة</th><th>النتيجة</th></tr></thead><tbody>
          {log.map((l) => (<tr key={l.id}><td className="num">{new Date(l.at).toLocaleDateString("en-GB")}</td><td><Link href={`/jobs/${l.job_id}`}>{l.title}</Link></td><td>{l.company}</td><td>{ST[l.status] || l.status}{l.status === "manual" && /^https?:/.test(l.note) && <> — <a href={l.note} target="_blank" rel="noopener noreferrer nofollow" style={{ color: "var(--blue)" }}>افتح الرابط</a></>}{l.status === "skipped" && " (ارفع سيرتك)"}</td></tr>))}
          {!log.length && <tr><td colSpan={4} className="note">لا نتائج بعد.</td></tr>}</tbody></table></div></>)}
    </div></section></>);
}
