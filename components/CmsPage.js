import Link from "next/link";
import { one } from "@/lib/db";
import { Body } from "@/components/PageBlocks";
// Renders a page managed in Admin → Pages (custom or imported built-in).
export async function CmsPage({ p }) {
  const parent = p.parent_id ? await one("SELECT slug,title FROM cms_pages WHERE id=$1", [p.parent_id]) : null;
  return (<>
    <section className="phead"><div className="wrap">{parent && <div className="crumbs"><Link href="/">الرئيسية</Link> › <Link href={`/${parent.slug}`}>{parent.title}</Link></div>}<h1>{p.title}</h1>{p.lead && <p>{p.lead}</p>}</div></section>
    <section className="sec"><div className="wrap" style={{ maxWidth: 900 }}><Body html={p.body} slug={p.slug} /></div></section>
  </>);
}
