import Link from "next/link";
import { notFound } from "next/navigation";
import { q, one } from "@/lib/db";
import { siteData, T } from "@/lib/site";
import PostCard from "@/components/PostCard";
const LABEL = { blog: ["المدوّنة", "نصائح وأدلة عملية للباحثين عن عمل وأصحاب العمل في الخليج."], news: ["الأخبار", "آخر مستجدات المنصة وسوق التوظيف."] };
const PER = 12;
export async function listMeta(type) { const site = await siteData().catch(() => ({})); return { title: T(site, "seo." + type, LABEL[type][0]), description: LABEL[type][1] }; }
export async function PostList({ type, searchParams: s }) {
  const page = Math.max(1, Number(s.page) || 1), tag = String(s.tag || "").trim(); const p = [type], w = ["type=$1", "status='published'", "published_at<=now()"];
  if (tag) { p.push(`%${tag}%`); w.push(`tags ILIKE $${p.length}`); }
  const [rows, cnt, tags] = await Promise.all([q(`SELECT * FROM posts WHERE ${w.join(" AND ")} ORDER BY published_at DESC LIMIT ${PER} OFFSET ${(page - 1) * PER}`, p), one(`SELECT COUNT(*)::int AS n FROM posts WHERE ${w.join(" AND ")}`, p),
    q("SELECT btrim(t) AS tag, COUNT(*)::int AS n FROM posts, unnest(string_to_array(replace(tags,'،',','), ',')) AS t WHERE type=$1 AND status='published' AND btrim(t)<>'' GROUP BY 1 ORDER BY n DESC LIMIT 14", [type])]);
  const pages = Math.ceil(cnt.n / PER); const qs = (n) => `/${type}?page=${n}${tag ? "&tag=" + encodeURIComponent(tag) : ""}`;
  return (<>
    <section className="phead"><div className="wrap"><h1>{LABEL[type][0]}</h1><p>{LABEL[type][1]}</p></div></section>
    <section className="sec"><div className="wrap">
      {tags.length > 0 && <div className="chips" style={{ marginBottom: "1.6rem" }}><Link href={`/${type}`} className={!tag ? "on" : ""}>الكل</Link>{tags.map((t) => <Link key={t.tag} href={`/${type}?tag=${encodeURIComponent(t.tag)}`} className={tag === t.tag ? "on" : ""}>{t.tag}</Link>)}</div>}
      {rows.length === 0 ? <div className="empty"><h3>لا توجد مقالات بعد</h3></div> : <div className="posts">{rows.map((r) => <PostCard key={r.id} p={r} />)}</div>}
      {pages > 1 && <div className="pager">{Array.from({ length: pages }, (_, i) => i + 1).map((n) => <Link key={n} href={qs(n)} className={n === page ? "on" : ""}>{n}</Link>)}</div>}
    </div></section></>);
}
export async function getPost(type, slug) { const post = await one("SELECT * FROM posts WHERE type=$1 AND slug=$2 AND status='published'", [type, decodeURIComponent(slug)]); return post; }
export async function postMeta(type, slug) { const p = await getPost(type, slug); return p ? { title: p.meta_title || p.title, description: p.meta_desc || p.excerpt || undefined, ...(p.image ? { openGraph: { images: [p.image] } } : {}) } : {}; }
export async function PostView({ type, slug }) {
  const p = await getPost(type, slug); if (!p) notFound();
  await q("UPDATE posts SET views=views+1 WHERE id=$1", [p.id]);
  const related = await q("SELECT * FROM posts WHERE type=$1 AND status='published' AND id<>$2 ORDER BY published_at DESC LIMIT 3", [type, p.id]);
  const tags = (p.tags || "").split(/[,،]/).map((t) => t.trim()).filter(Boolean);
  const ld = { "@context": "https://schema.org", "@type": type === "news" ? "NewsArticle" : "BlogPosting", headline: p.title, datePublished: p.published_at, author: { "@type": "Person", name: p.author || "CV Warehouse" }, ...(p.image ? { image: p.image } : {}), description: p.excerpt };
  return (<>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
    <section className="phead"><div className="wrap"><div className="crumbs"><Link href="/">الرئيسية</Link> › <Link href={`/${type}`}>{LABEL[type][0]}</Link></div><h1>{p.title}</h1><p>{new Date(p.published_at).toLocaleDateString("ar-AE", { year: "numeric", month: "long", day: "numeric" })}{p.author ? ` · ${p.author}` : ""}</p></div></section>
    <section className="sec"><div className="wrap">
      {p.image && <img src={p.image} alt="" style={{ width: "100%", maxWidth: 760, display: "block", margin: "0 auto 2rem", borderRadius: 16 }} />}
      <article className="prose" dangerouslySetInnerHTML={{ __html: p.body }} />
      {tags.length > 0 && <div className="tags" style={{ maxWidth: 760, margin: "2rem auto 0" }}>{tags.map((t) => <Link key={t} href={`/${type}?tag=${encodeURIComponent(t)}`}>{t}</Link>)}</div>}
    </div></section>
    {related.length > 0 && <section className="sec alt"><div className="wrap"><h2 className="h2" style={{ fontSize: "1.5rem", marginBottom: "1.4rem" }}>اقرأ أيضاً</h2><div className="posts">{related.map((r) => <PostCard key={r.id} p={r} />)}</div></div></section>}
  </>);
}
