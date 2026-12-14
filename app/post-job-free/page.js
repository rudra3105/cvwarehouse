import PostJob from "@/components/PostJob";
import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export const metadata = { title: "انشر وظيفة مجاناً", description: "إعلان وظيفة قياسي مجاني لمدة 15 يوماً، مع خيار الإعلان المميّز." };
export default async function Page() {
  const u = await currentUser();
  return (<>
    <section className="phead"><div className="wrap"><h1>انشر وظيفة مجاناً</h1><p>الإعلان القياسي مجاني ويظهر 15 يوماً. الإعلان المميّز مدفوع ويظهر في أعلى النتائج.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 780 }}><PostJob user={u ? { role: u.role, org: u.org } : null} /></div></section>
  </>);
}
