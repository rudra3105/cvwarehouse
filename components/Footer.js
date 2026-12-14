import Link from "next/link";
import { menuJobSeekers, menuEmployers, waLink } from "@/lib/content";
export default function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="cols">
          <div>
            <div className="logo" style={{ marginBottom: ".8rem" }}>مستودع السير الذاتية</div>
            <p style={{ opacity: .75, maxWidth: "34ch", fontSize: ".95rem" }}>
              برمجيات تتقدّم نيابةً عنك ومستشارون يعرفون سوق التوظيف الخليجي: أتمتة التقديم، توزيع السير، وكتابة احترافية.
            </p>
          </div>
          <div><h4>للباحثين عن عمل</h4>{menuJobSeekers.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/earn-25-commission-affiliate-program">اربح عمولة 25%</Link></div>
          <div><h4>لأصحاب العمل</h4>{menuEmployers.map(([h, t]) => <Link key={h} href={h}>{t}</Link>)}<Link href="/post-job-free">انشر وظيفة مجاناً</Link><Link href="/find-jobs">ابحث عن وظيفة</Link></div>
          <div>
            <h4>الشركة</h4>
            <Link href="/about">من نحن</Link>
            <Link href="/faq">الأسئلة الشائعة</Link>
            <Link href="/contact">تواصل معنا</Link>
            <Link href="/privacy">الخصوصية</Link>
            <Link href="/terms">الشروط</Link>
            <a href={waLink()} target="_blank" rel="noopener noreferrer">واتساب</a>
            <a href="tel:+15069720091"><span className="num">+1 506-972-0091</span></a>
            <a href="https://www.linkedin.com/company/cv-warehouse-autopilot" target="_blank" rel="noopener noreferrer">لينكدإن</a>
            <a href="https://www.youtube.com/@CV-warehouse" target="_blank" rel="noopener noreferrer">يوتيوب</a>
          </div>
        </div>
        <div className="bot">
          <span>© {new Date().getFullYear()} مستودع السير الذاتية — جميع الحقوق محفوظة</span>
          <span>لا يمكن لأي جهة ضمان الحصول على وظيفة.</span>
        </div>
      </div>
    </footer>
  );
}
