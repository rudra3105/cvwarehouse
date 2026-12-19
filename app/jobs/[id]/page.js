import { notFound } from "next/navigation";
import { q, one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import ApplyForm from "@/components/ApplyForm";
import Banners from "@/components/Banners";
import { siteData } from "@/lib/site";
import { ReviewForm } from "@/components/PublicForms";
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }) { const j = await one("SELECT title,company FROM jobs WHERE id=$1", [Number(params.id) || 0]); return j ? { title: `${j.title} — ${j.company}` } : {}; }
export default async function Page({ params }) {
  const j = await one("SELECT * FROM jobs WHERE id=$1 AND status='live' AND (expires_at IS NULL OR expires_at>now())", [Number(params.id) || 0]);
  if (!j) notFound();
  await q("UPDATE jobs SET views=views+1 WHERE id=$1", [j.id]);
  const u = await currentUser();
  const applied = u ? await one("SELECT 1 AS x FROM applications WHERE job_id=$1 AND user_id=$2", [j.id, u.id]) : null;
  const [site, reviews] = await Promise.all([siteData().catch(() => ({})), q("SELECT * FROM reviews WHERE status='approved' AND lower(company)=lower($1) ORDER BY id DESC LIMIT 20", [j.company])]);
  const avg = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 0;
  const ld = { "@context": "https://schema.org", "@type": "JobPosting", title: j.title, description: j.descr, datePosted: j.created_at, validThrough: j.expires_at, hiringOrganization: { "@type": "Organization", name: j.company }, jobLocation: { "@type": "Place", address: { "@type": "PostalAddress", addressLocality: j.city, addressRegion: j.state } } };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <section className="phead"><div className="wrap"><h1>{j.title}</h1><p>{j.company} · {j.city}{j.state ? `، ${j.state}` : ""} · {j.type}{j.salary ? ` · ${j.salary} ${j.currency} ${j.period}` : ""}</p></div></section>
    <section className="sec"><div className="wrap two">
      <div><article className="doc"><h2>الوصف</h2><p style={{ whiteSpace: "pre-wrap", maxWidth: "none" }}>{j.descr}</p>{j.skills && <p className="note">المهارات: {j.skills}</p>}{j.deadline && <p className="note">آخر موعد: {new Date(j.deadline).toLocaleDateString("en-GB")}</p>}</article>
        <Banners site={site} pos="job_page" />
        <article className="doc" style={{ marginTop: "1.6rem" }}><h2>تقييمات {j.company}{reviews.length > 0 && <small style={{ fontWeight: 400, color: "var(--mut)" }}> · {avg.toFixed(1)} ★ ({reviews.length})</small>}</h2>{reviews.length === 0 ? <p className="note">لا تقييمات بعد — كن أول من يقيّم هذه الشركة.</p> : reviews.map((r) => <div className="rv" key={r.id}><div className="st">{"★".repeat(r.rating)}{"☆".repeat(5 - r.rating)}</div>{r.title && <b>{r.title}</b>}<p style={{ whiteSpace: "pre-wrap" }}>{r.body}</p><small className="note">{r.author} · {new Date(r.created_at).toLocaleDateString("en-GB")}</small></div>)}<ReviewForm company={j.company} /></article></div>
      <div>{j.apply_mode === "url" ? <div className="form"><a className="btn clay" href={j.apply_target} target="_blank" rel="noopener noreferrer nofollow">التقديم عبر موقع الجهة</a></div>
        : applied ? <div className="form"><div className="msg ok">قدّمت على هذه الوظيفة مسبقاً.</div></div>
        : <ApplyForm job={{ id: j.id, mode: j.apply_mode, questions: j.questions || [] }} loggedIn={!!u} />}</div>
    </div></section>
  </>);
}
