import HealthCheck from "@/components/HealthCheck";
export const metadata = { title: "فحص صحة المنظمة", description: "قيّم 17 مجالاً في 5 ركائز لإدارة الموارد البشرية واحصل على تقرير فوري." };
export default function Page() {
  return (<>
    <section className="phead"><div className="wrap"><h1>فحص صحة المنظمة</h1><p>17 مجالاً في خمس ركائز. حدّد الأعراض الموجودة واحصل على درجة وتقرير بأولويات المعالجة.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 820 }}><HealthCheck /></div></section>
  </>);
}
