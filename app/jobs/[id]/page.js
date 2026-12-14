import { notFound } from "next/navigation";
import { q, one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import ApplyForm from "@/components/ApplyForm";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) { const j = await one("SELECT title,company FROM jobs WHERE id=$1", [Number(params.id) || 0]); return j ? { title: `${j.title} — ${j.company}` } : {}; }
export default async function Page({ params }) {
  const j = await one("SELECT * FROM jobs WHERE id=$1 AND status='live' AND (expires_at IS NULL OR expires_at>now())", [Number(params.id) || 0]);
  if (!j) notFound();
  await q("UPDATE jobs SET views=views+1 WHERE id=$1", [j.id]);
  const u = await currentUser();
  const applied = u ? await one("SELECT 1 AS x FROM applications WHERE job_id=$1 AND user_id=$2", [j.id, u.id]) : null;
  const ld = { "@context": "https://schema.org", "@type": "JobPosting", title: j.title, description: j.descr, datePosted: j.created_at, validThrough: j.expires_at, hiringOrganization: { "@type": "Organization", name: j.company }, jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: j.city, addressRegion: j.state } } };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <section className="phead"><div className="wrap"><h1>{j.title}</h1><p>{j.company} · {j.city}{j.state ? `، ${j.state}` : ""} · {j.type}{j.salary ? ` · ${j.salary} ${j.currency} ${j.period}` : ""}</p></div></section>
    <section className="sec"><div className="wrap two">
      <div><article className="doc"><h2>الوصف</h2><p style={{ whiteSpace: "pre-wrap", maxWidth: "none" }}>{j.descr}</p>{j.skills && <p className="note">المهارات: {j.skills}</p>}{j.deadline && <p className="note">آخر موعد: {new Date(j.deadline).toLocaleDateString("en-GB")}</p>}</article></div>
      <div>{j.apply_mode === "url" ? <div className="form"><a className="btn clay" href={j.apply_target} target="_blank" rel="noopener noreferrer nofollow">التقديم عبر موقع الجهة</a></div>
        : applied ? <div className="form"><div className="msg ok">قدّمت على هذه الوظيفة مسبقاً.</div></div>
        : <ApplyForm job={{ id: j.id, mode: j.apply_mode, questions: j.questions || [] }} loggedIn={!!u} />}</div>
    </div></section>
  </>);
}
