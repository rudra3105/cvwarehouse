import Link from "next/link";
import { q, one } from "@/lib/db";
import { pageSave, pageOp, importBuiltinPages } from "@/lib/admin-actions2";
import { importBuiltins } from "@/lib/builtin";
import { getSetting, saveSetting } from "@/lib/settings";
import { PageHead, Card, Badge, Icon, Empty } from "@/components/admin/ui";
import { CtxNode, RichEditor, Confirm } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Pages" };
function Ops({ p, ctx }) {
  const B = ({ op, children, cls = "" }) => <button name="op" value={op} className={ctx ? cls : "bt o sm " + cls}>{children}</button>;
  return <form action={pageOp} style={ctx ? { display: "contents" } : undefined} className={ctx ? undefined : "row-a"}><input type="hidden" name="id" value={p.id} />
    <B op="up">{ctx ? "↑ Move up" : "↑"}</B><B op="down">{ctx ? "↓ Move down" : "↓"}</B>
    {ctx && <Link href={`/admin/pages?edit=${p.id}`}>Edit the page</Link>}{ctx && <Link href={`/admin/pages?edit=${p.id}&mode=settings`}>Page Settings</Link>}{ctx && <Link href={`/admin/pages?edit=${p.id}&mode=html`}>Edit the HTML code</Link>}{ctx && <Link href={`/admin/pages?new=1&parent=${p.id}`}>Add sub-page</Link>}
    <B op="menu">{ctx ? (p.in_menu ? "Remove from top menu" : "Show in top menu") : "Menu"}</B><B op="footer">{ctx ? (p.in_footer ? "Remove from footer" : "Show in footer") : "Footer"}</B>
    <B op="default">{ctx ? (p.is_default ? "Unset default page" : "Set as Default Page (replaces home)") : "Home"}</B>
    <B op="active">{ctx ? (p.active ? "Deactivate" : "Activate") : p.active ? "Hide" : "Show"}</B>
    {ctx && <Link href={`/admin/pages?edit=${p.id}&mode=settings#ext`}>Set Custom Extension{p.ext ? ` (.${p.ext})` : ""}</Link>}
    {ctx ? <Confirm className="dn" name="op" value="delete" msg={p.builtin ? "Reset this built-in page? Your edits are removed and the original design comes back." : "Delete this page? Sub-pages move up one level."}>{p.builtin ? "Reset to default" : "Delete Page"}</Confirm> : null}</form>;
}
function Tree({ rows, parent }) {
  const kids = rows.filter((r) => (r.parent_id ?? null) === parent); if (!kids.length) return null;
  return <ul className="ax-tree">{kids.map((p) => (<li key={p.id}>
    <CtxNode id={p.id} items={<Ops p={p} ctx />}>
      <div className={"ax-node" + (p.active ? "" : " off")}>
        <Icon n="file" s={17} c="#0878B8" /><div><div className="ttl rtl">{p.title}</div><div className="sl">/{p.slug}</div></div>
        <div className="acts">{p.is_default && <Badge t="Home page" c="g" />}{p.in_menu && <Badge t="Menu" c="b" />}{p.in_footer && <Badge t="Footer" />}{p.builtin && <Badge t="Built-in" c="y" />}{p.ext && <Badge t={"." + p.ext} />}{!p.active && <Badge t="Inactive" c="r" />}
          <Link href={`/admin/pages?edit=${p.id}`} className="bt sm"><Icon n="edit" s={14} />Edit</Link><a href={`/${p.slug}`} target="_blank" className="bt o sm"><Icon n="eye" s={14} /></a><Ops p={p} /></div>
      </div></CtxNode>
    <Tree rows={rows} parent={p.id} /></li>))}</ul>;
}
export default async function Page({ searchParams: s }) {
  if ((await getSetting("builtin_imported", "0")) !== "1") { await importBuiltins(); await saveSetting("builtin_imported", "1"); }
  const rows = await q("SELECT * FROM cms_pages ORDER BY builtin, sort, id");
  const mode = s.mode || "content";
  const editing = s.edit ? rows.find((r) => r.id === Number(s.edit)) : null;
  const show = s.new || editing; const v = editing || { active: true, parent_id: Number(s.parent) || "" };
  return (<>
    <PageHead title="Pages" sub="Build your own pages (About a service, landing pages, policies…). Left-click to select, right-click a page for more options — or use the buttons.">{!show && <Link href="/admin/pages?new=1" className="bt"><Icon n="plus" s={16} />Add page</Link>}</PageHead>
    {s.saved && <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Saved. The page is live.</div>}
    {s.err && <div className="ax-warn" style={{ background: "#FDE5E2", borderColor: "#F0C4C0", color: "#7a1d15" }}>{s.err}</div>}
    {show && <Card title={editing ? `Edit page — ${editing.title}` : "New page"} actions={<Link className="bt o sm" href="/admin/pages">Cancel</Link>}>
      <form action={pageSave} className="ax-form"><input type="hidden" name="id" value={editing?.id || ""} />
        {(mode === "settings" || !editing) && <>
        <div className="ax-f full"><label>Page title *</label><input type="text" name="title" defaultValue={v.title || ""} required className="rtl" /></div>
        <div className="ax-f"><label>URL address (slug)</label><input type="text" name="slug" defaultValue={v.slug || ""} dir="ltr" placeholder="auto from title" /><small>The page will be at {process.env.NEXT_PUBLIC_SITE_URL || "your-domain.com"}/<b>slug</b></small></div>
        <div className="ax-f"><label>Parent page</label><select name="parent_id" defaultValue={v.parent_id || ""}><option value="">— none (top level) —</option>{rows.filter((r) => r.id !== editing?.id).map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}</select></div>
        </>}
        {editing && <div className="ax-f full"><div className="row-a">{[["content", "Visual editor"], ["html", "HTML code"], ["settings", "Page settings"]].map(([m, l]) => <Link key={m} className={"bt sm " + (mode === m ? "" : "o")} href={`/admin/pages?edit=${editing.id}&mode=${m}`}>{l}</Link>)}</div></div>}
        {mode === "html" && editing ? <div className="ax-f full"><label>HTML source</label><textarea name="body" defaultValue={v.body || ""} rows={22} dir="ltr" spellCheck={false} style={{ fontFamily: "ui-monospace,Menlo,monospace", fontSize: 13 }} /><small>Dynamic blocks: <code>&lt;div data-block="plans"&gt;&lt;/div&gt;</code> (also packages, prices, templates, hrsearch). Keep them if you want that section.</small></div>
        : (mode === "content" || !editing) ? <div className="ax-f full"><label>Content</label><RichEditor name="body" defaultValue={v.body || ""} /></div> : null}
        {(mode === "settings" || !editing) && <>
        <div className="ax-f full"><label>Intro line (under the title)</label><input type="text" name="lead" defaultValue={v.lead || ""} className="rtl" /></div>
        <div className="ax-f" id="ext"><label>Custom extension</label><input type="text" name="ext" defaultValue={v.ext || ""} dir="ltr" placeholder="html, htm or php" /><small>Optional: also serve this page at /{v.slug || "slug"}.<b>{v.ext || "html"}</b></small></div>
        <div className="ax-f"><label>SEO title</label><input type="text" name="meta_title" defaultValue={v.meta_title || ""} className="rtl" /></div>
        <div className="ax-f"><label>SEO description</label><input type="text" name="meta_desc" defaultValue={v.meta_desc || ""} className="rtl" /></div>
        <div className="ax-f full"><div className="row-a" style={{ gap: 24 }}>{[["active", "Active (visible)", v.active], ["in_menu", "Show in top menu", v.in_menu], ["in_footer", "Show in footer", v.in_footer]].map(([n, l, on]) => <label key={n} className="ck"><span className="sw"><input type="checkbox" name={n} defaultChecked={!!on} /><i /></span>{l}</label>)}</div></div></>}
        {editing && mode !== "settings" && <>{[["title", v.title], ["slug", v.slug], ["parent_id", v.parent_id || ""], ["meta_title", v.meta_title], ["meta_desc", v.meta_desc], ["lead", v.lead], ["ext", v.ext]].map(([n, x]) => <input key={n} type="hidden" name={n} value={x || ""} />)}{[["active", v.active], ["in_menu", v.in_menu], ["in_footer", v.in_footer]].map(([n, on]) => on ? <input key={n} type="hidden" name={n} value="on" /> : null)}</>}
        <div className="ax-f full"><div className="row-a"><button className="bt g"><Icon n="check" s={16} />Save page</button><Link className="bt o" href="/admin/pages">Cancel</Link>{editing && <a className="bt o" target="_blank" href={`/${editing.slug}`}>View live</a>}</div></div>
      </form></Card>}
    <Card title="Pages" sub="Right-click a row for the context menu" actions={<form action={importBuiltinPages}><button className="bt o sm">Restore missing built-in pages</button></form>}>
      {rows.length === 0 ? <Empty title="No pages yet" sub="Use “Add page” to create the first one." /> : <Tree rows={rows} parent={null} />}
    </Card>
    <Card title="System pages" sub="Functional pages (shop, jobs, tools). Edit their headings and SEO in Website → Texts & Titles.">
      <div className="row-a">{["pricing", "faq", "contact", "find-jobs", "post-job-free", "blog", "news", "courses"].map((k) => <a key={k} href={`/${k}`} target="_blank" className="bg" style={{ textDecoration: "none" }}>/{k}</a>)}</div>
    </Card></>);
}
