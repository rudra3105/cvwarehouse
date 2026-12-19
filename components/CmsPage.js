import Link from "next/link";
import { one } from "@/lib/db";
// Renders a page created in Admin → Pages.
export async function CmsPage({ p }) {
  const parent = p.parent_id ? await one("SELECT slug,title FROM cms_pages WHERE id=$1", [p.parent_id]) : null;
  return (<>
    <section className="phead"><div className="wrap">{parent && <div className="crumbs"><Link href="/">الرئيسية</Link> › <Link href={`/${parent.slug}`}>{parent.title}</Link></div>}<h1>{p.title}</h1></div></section>
    <section className="sec"><div className="wrap"><article className="prose" dangerouslySetInnerHTML={{ __html: p.body }} /></div></section>
  </>);
}
