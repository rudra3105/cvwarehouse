import TypingTest from "@/components/TypingTest";
export const metadata = { title: "اختبار الطباعة المجاني", description: "قِس سرعتك ودقتك بالعربية والإنجليزية واحصل على شهادة قابلة للمشاركة." };
export default function Page() {
  return (<>
    <section className="phead"><div className="wrap"><h1>اختبار الطباعة</h1><p>مجاني بالعربية والإنجليزية، بلا حساب. اختر المدة والمستوى وابدأ الكتابة.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 920 }}><TypingTest /></div></section>
  </>);
}
