import IqTest from "@/components/IqTest";
export const metadata = { title: "اختبار القدرات والذكاء المجاني", description: "32 سؤالاً في 20 دقيقة: لفظي ورقمي ومنطقي وتجريدي، بلا تسجيل." };
export default function Page() {
  return (<>
    <section className="phead"><div className="wrap"><h1>اختبار القدرات والذكاء</h1><p>32 سؤالاً، 20 دقيقة، أربعة مجالات. نتيجة تفصيلية بلا تسجيل.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}><IqTest /></div></section>
  </>);
}
