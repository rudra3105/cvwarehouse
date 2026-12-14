import { faqGroups, faqs } from "@/lib/content";
export const metadata = { title: "الأسئلة الشائعة", description: "إجابات مصنّفة عن الطلب والخدمات والأسعار والاسترداد والخصوصية." };
export default function Page() {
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
