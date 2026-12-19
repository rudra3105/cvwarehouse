import Link from "next/link";
import { menuJobSeekers, menuEmployers, waLink } from "@/lib/content";
import { NewsletterForm } from "@/components/PublicForms";
import { T } from "@/lib/site";
export default function Footer({ site = {} }) {
  const s = site.s || {}; const wa = waLink(undefined, s.whatsapp || undefined); const posts = site.posts || {};
  const ln = s.social_linkedin || "https://www.linkedin.com/company/cv-warehouse-autopilot", yt = s.social_youtube || "https://www.youtube.com/@CV-warehouse";
  const phone = s.contact_phone || "+1 506-972-0091";
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="cols">
          <div>
            <div className="logo" style={{ marginBottom: ".8rem" }}>{s.site_name || "مستودع السير الذاتية"}</div>
            <p style={{ opacity: .75, maxWidth: "34ch", fontSize: ".95rem" }}>{T(site, "footer.about", "برمجيات تتقدّم نيابةً عنك ومستشارون يعرفون سوق التوظيف الخليجي: أتمتة التقديم، توزيع السير، وكتابة احترافية.")}</p>
            <NewsletterForm />
          </div>
          <div><h4>للباحثين عن عمل</h4>{menuJobSeekers.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/courses">الدورات التدريبية</Link><Link href="/earn-25-commission-affiliate-program">اربح عمولة 25%</Link></div>
          <div><h4>لأصحاب العمل</h4>{menuEmployers.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/post-job-free">انشر وظيفة مجاناً</Link><Link href="/find-jobs">ابحث عن وظيفة</Link></div>
          <div>
            <h4>الشركة</h4>
            <Link href="/about">من نحن</Link>
            <Link href="/faq">الأسئلة الشائعة</Link>
            {posts.blog > 0 && <Link href="/blog">المدوّنة</Link>}
            {posts.news > 0 && <Link href="/news">الأخبار</Link>}
            {(site.foot || []).map((p) => <Link key={p.slug} href={`/${p.slug}`}>{p.title}</Link>)}
            <Link href="/contact">تواصل معنا</Link>
            <Link href="/privacy">الخصوصية</Link>
            <Link href="/terms">الشروط</Link>
            <a href={wa} target="_blank" rel="noopener noreferrer">واتساب</a>
            <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}><span className="num">{phone}</span></a>
            {s.contact_email && <a href={`mailto:${s.contact_email}`}>{s.contact_email}</a>}
            <a href={ln} target="_blank" rel="noopener noreferrer">لينكدإن</a>
            <a href={yt} target="_blank" rel="noopener noreferrer">يوتيوب</a>
            {s.social_instagram && <a href={s.social_instagram} target="_blank" rel="noopener noreferrer">إنستغرام</a>}
            {s.social_x && <a href={s.social_x} target="_blank" rel="noopener noreferrer">إكس</a>}
          </div>
        </div>
        <div className="bot">
          <span>© {new Date().getFullYear()} {s.site_name || "مستودع السير الذاتية"} — جميع الحقوق محفوظة</span>
          <span>{T(site, "footer.disclaimer", "لا يمكن لأي جهة ضمان الحصول على وظيفة.")}</span>
        </div>
      </div>
    </footer>
  );
}
