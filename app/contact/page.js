import LeadForm from "@/components/LeadForm";
import { waLink } from "@/lib/content";
export const metadata = { title: "تواصل معنا", description: "ابدأ رحلتك المهنية في الخليج — أرسل طلبك أو تحدّث مع خبير عبر واتساب." };
export default function Page({ searchParams }) {
  return (
    <>
      <section className="phead"><div className="wrap"><h1>ابدأ الآن</h1><p>أرسل بياناتك وسيتواصل معك مستشار، أو تحدّث معنا مباشرة.</p></div></section>
      <section className="sec">
        <div className="wrap two">
          <LeadForm plan={searchParams?.plan} topic={searchParams?.topic} />
          <aside>
            <span className="kicker">قنوات أخرى</span>
            <ul className="pts">
              <li><a href={waLink()} target="_blank" rel="noopener noreferrer"><b>واتساب</b><br />تحدّث مع خبير مهني الآن</a></li>
              <li><a href="tel:+15069720091"><b>الهاتف (الخط العالمي)</b><br /><span className="num">+1 506-972-0091</span></a></li>
              <li><b>الوقت المعتاد للرد</b><br />خلال يوم عمل واحد</li>
            </ul>
          </aside>
        </div>
      </section>
    </>
  );
}
