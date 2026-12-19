import { faqGroups as baseGroups, faqs as baseFaqs } from "@/lib/content";
import { q } from "@/lib/db";
import { siteData, T } from "@/lib/site";
export const dynamic = "force-dynamic";
export async function generateMetadata() { const site = await siteData().catch(() => ({})); return { title: T(site, "seo.faq", "الأسئلة الشائعة"), description: "إجابات مصنّفة عن الطلب والخدمات والأسعار والاسترداد والخصوصية." }; }
export default async function Page() {
  const extra = await q("SELECT * FROM faqs WHERE active ORDER BY grp, sort, id").catch(() => []);
  const byGrp = {}; for (const f of extra) (byGrp[f.grp] ||= []).push([f.question, f.answer]);
  const faqGroups = [...baseGroups, ...Object.entries(byGrp).map(([g, items]) => ({ g, items }))];
  const faqs = [...baseFaqs, ...extra.map((f) => [f.question, f.answer])];
  const ld = { "@context": "https://schema.org", "@type": "FAQPage", mainEntity: faqs.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <section className="phead"><div className="wrap"><h1>الأسئلة الشائعة</h1><p>لم تجد إجابتك؟ راسلنا عبر واتساب أو البريد وسنردّ خلال يوم عمل.</p></div></section>
      <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}>
        <div className="chips">{faqGroups.map((g, i) => <a key={g.g} href={`#g${i}`}>{g.g}</a>)}</div>
        {faqGroups.map((g, i) => (
          <div key={g.g} id={`g${i}`} style={{ marginTop: "2rem", scrollMarginTop: 90 }}>
            <h2 className="h2" style={{ fontSize: "1.4rem", marginBottom: ".8rem" }}>{g.g}</h2>
            <div className="faq">{g.items.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>
          </div>
        ))}
      </div></section>
    </>
  );
}
