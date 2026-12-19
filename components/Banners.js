import Link from "next/link";
// Renders active banners for a position (server component; data comes from the cached site data).
export default function Banners({ site, pos }) {
  const list = (site?.banners || []).filter((b) => b.position === pos); if (!list.length) return null;
  return list.map((b) => {
    if (b.code) return <div key={b.id} className={"adbox " + pos} dangerouslySetInnerHTML={{ __html: b.code }} />;
    if (pos === "topbar") return <div key={b.id} className="tbar">{b.url ? <Link href={b.url}>{b.text}</Link> : b.text}</div>;
    const inner = b.image ? <img src={b.image} alt={b.text || ""} loading="lazy" /> : <span>{b.text}</span>;
    return <div key={b.id} className={"adbox " + pos}>{b.url ? <Link href={b.url}>{inner}</Link> : inner}</div>;
  });
}
