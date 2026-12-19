import { q } from "@/lib/db";
import { tagOp } from "@/lib/admin-actions2";
import { Saved } from "@/components/admin/forms";
import { PageHead, Card, Empty } from "@/components/admin/ui";
import { Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Tags" };
export default async function Page({ searchParams: s }) {
  const rows = await q("SELECT btrim(t) AS tag, COUNT(*)::int AS n FROM posts, unnest(string_to_array(replace(tags,'،',','), ',')) AS t WHERE btrim(t)<>'' GROUP BY 1 ORDER BY n DESC, 1");
  return (<><PageHead title="Tags" sub="Tags come from Blog and News posts (add them in each post). Rename or remove a tag across all posts here." /><Saved s={s} />
    <Card flush>{rows.length === 0 ? <Empty title="No tags yet" sub="Add comma-separated tags when you write a blog post." /> : <div className="ax-tw"><table><thead><tr><th>Tag</th><th className="n">Posts</th><th>Rename / remove</th></tr></thead><tbody>
      {rows.map((r) => <tr key={r.tag}><td className="rtl t">{r.tag}</td><td className="n">{r.n}</td><td><form action={tagOp} className="row-a"><input type="hidden" name="tag" value={r.tag} /><input type="text" name="to" placeholder="New name" style={{ maxWidth: 200 }} className="rtl" /><button name="op" value="rename" className="bt o sm">Rename</button><Confirm name="op" value="delete" msg="Remove this tag from every post?">Remove</Confirm></form></td></tr>)}</tbody></table></div>}</Card></>);
}
