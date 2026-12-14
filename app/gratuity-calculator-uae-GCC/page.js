import Gratuity from "@/components/Gratuity";
export const metadata = { title: "حاسبة مكافأة نهاية الخدمة (الخليج)", description: "قدّر مكافأة نهاية الخدمة في الإمارات والسعودية وقطر والبحرين وعُمان والكويت." };
export default function Page() {
  return (<>
    <section className="phead"><div className="wrap"><h1>حاسبة مكافأة نهاية الخدمة</h1><p>أداة مجانية لست دول خليجية مع تفصيل الحساب وقائمة التسوية.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}><Gratuity /></div></section>
  </>);
}
