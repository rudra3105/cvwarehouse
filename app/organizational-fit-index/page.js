import FitIndex from "@/components/FitIndex";
export const metadata = { title: "مؤشر الملاءمة التنظيمية", description: "قيّم توافق الموظفين والمرشحين مع قيم منظمتك، مجاناً وداخل المتصفح." };
export default function Page() {
  return (<>
    <section className="phead"><div className="wrap"><h1>مؤشر الملاءمة التنظيمية</h1><p>أداة مجانية تعمل داخل متصفحك: قيّم موظفيك الحاليين أو افرز المرشحين.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 860 }}><FitIndex /></div></section>
  </>);
}
