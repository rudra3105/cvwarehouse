import PostJob from "@/components/PostJob";
import { currentUser } from "@/lib/auth";
import { q } from "@/lib/db";
import { siteData, T } from "@/lib/site";
export const dynamic = "force-dynamic";
export const _unused = { title: "انشر وظيفة مجاناً", description: "إعلان وظيفة قياسي مجاني لمدة 15 يوماً، مع خيار الإعلان المميّز." };
export async function generateMetadata() { return { title: "انشر وظيفة مجاناً", description: "إعلان وظيفة قياسي مجاني لمدة 15 يوماً، مع خيار الإعلان المميّز." }; }
export default async function Page() {
  const [u, cats, locs, site] = await Promise.all([currentUser(), q("SELECT name FROM categories WHERE active ORDER BY sort,name"), q("SELECT name FROM locations WHERE active ORDER BY sort,name"), siteData().catch(() => ({}))]);
  return (<>
    <section className="phead"><div className="wrap"><h1>{T(site, "post.title", "انشر وظيفة مجاناً")}</h1><p>الإعلان القياسي مجاني ويظهر 15 يوماً. الإعلان المميّز مدفوع ويظهر في أعلى النتائج.</p></div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 780 }}><PostJob user={u ? { role: u.role, org: u.org } : null} cats={cats.map((c) => c.name)} cities={locs.map((l) => l.name)} /></div></section>
  </>);
}
