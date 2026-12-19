import Link from "next/link";
export default function PostCard({ p }) {
  const href = `/${p.type}/${p.slug}`; const tags = (p.tags || "").split(/[,،]/).map((t) => t.trim()).filter(Boolean).slice(0, 3);
  return (<article className="post">{p.image ? <Link href={href}><img className="im" src={p.image} alt="" loading="lazy" /></Link> : <Link href={href} className="im" aria-hidden="true" />}
    <div className="bd"><small>{new Date(p.published_at).toLocaleDateString("ar-AE", { year: "numeric", month: "long", day: "numeric" })}{p.type === "news" ? " · خبر" : ""}</small><h3><Link href={href}>{p.title}</Link></h3>{p.excerpt && <p>{p.excerpt}</p>}{tags.length > 0 && <div className="tags">{tags.map((t) => <Link key={t} href={`/${p.type}?tag=${encodeURIComponent(t)}`}>{t}</Link>)}</div>}</div></article>);
}
