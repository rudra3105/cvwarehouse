import { one } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "التحقق من شهادة الطباعة", robots: { index: false } };
export default async function Page({ params }) {
  const c = await one("SELECT * FROM typing_certs WHERE code=$1", [params.code.toUpperCase()]);
  return (<><section className="phead"><div className="wrap"><h1>التحقق من شهادة الطباعة</h1><p dir="ltr" style={{ textAlign: "start" }}>{params.code}</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 640 }}>
      {c ? <div className="result"><span>شهادة صحيحة</span><b><span className="num">{c.wpm}</span> WPM</b><small>الاسم: {c.name || "—"} · الدقة {c.acc}% · التقدير {c.grade} · المستوى {c.level} · {new Date(c.created_at).toLocaleDateString("en-GB")}</small></div> : <div className="msg err" style={{ padding: "1rem" }}>لا توجد شهادة بهذا الرمز.</div>}
      <p className="note">الاختبار تدريبي وليس مؤهلاً معتمداً.</p></div></section></>);
}
