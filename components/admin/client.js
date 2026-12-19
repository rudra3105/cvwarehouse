"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Icon } from "./ui";

export function Sidebar({ nav, perms }) {
  const path = usePathname(); const sp = useSearchParams();
  const full = path + (sp.toString() ? "?" + sp.toString() : "");
  const all = nav.flatMap((g) => g.items.map(([h]) => h));
  const isOn = (h) => {
    const [p, qs] = h.split("?");
    if (path !== p) return false;
    if (qs) { const [k, v] = qs.split("="); return sp.get(k) === v; }
    const peers = all.filter((x) => x.startsWith(p + "?"));
    return !peers.some((x) => { const [k] = x.split("?")[1].split("="); return sp.get(k); });
  };
  const cur = nav.find((g) => g.items.some(([h]) => h.split("?")[0] === path || (path.startsWith(h.split("?")[0] + "/") && h !== "/admin"))) || nav[0];
  const [open, setOpen] = useState(cur?.id);
  useEffect(() => setOpen(cur?.id), [cur?.id]);
  return (
    <aside className="ax-side" aria-label="Admin navigation">
      <Link href="/admin" className="ax-brand"><i>CV</i><span><b>CV Warehouse</b><small>Admin panel</small></span></Link>
      {nav.filter((g) => !perms || perms.includes(g.id)).map((g) => (
        <div key={g.id} className={"ax-grp" + (open === g.id ? " open" : "") + (cur?.id === g.id ? " cur" : "")}>
          <button type="button" onClick={() => setOpen(open === g.id ? "" : g.id)} aria-expanded={open === g.id}><Icon n={g.icon} /><span>{g.label}</span><Icon n="chev" s={16} className="chev" /></button>
          <div className="ax-sub">{g.items.map(([h, l]) => <Link key={h} href={h} className={isOn(h) ? "on" : ""}>{l}</Link>)}</div>
        </div>
      ))}
    </aside>
  );
}
export function Burger() { return <button className="ax-burger" aria-label="Menu" onClick={() => document.querySelector(".ax")?.classList.toggle("nav-open")}><Icon n="menu" s={22} /></button>; }
export function NavCloser() { const p = usePathname(); useEffect(() => { document.querySelector(".ax")?.classList.remove("nav-open"); }, [p]); useEffect(() => { const h = (e) => { if (e.target.classList?.contains("ax") && e.target.classList.contains("nav-open")) e.target.classList.remove("nav-open"); }; document.addEventListener("click", h); return () => document.removeEventListener("click", h); }, []); return null; }
export function UserMenu({ name, email }) {
  const [o, setO] = useState(false); const r = useRef(null);
  useEffect(() => { const h = (e) => { if (r.current && !r.current.contains(e.target)) setO(false); }; document.addEventListener("click", h); return () => document.removeEventListener("click", h); }, []);
  return (
    <div className="ax-user" ref={r}>
      <button type="button" onClick={() => setO(!o)} aria-haspopup="true" aria-expanded={o}><span className="ax-av">{(name || email || "A")[0].toUpperCase()}</span><span style={{ lineHeight: 1.2, textAlign: "left" }}><b style={{ display: "block", fontSize: 13.5 }}>{name || "Administrator"}</b><small style={{ color: "#64748B" }}>{email}</small></span><Icon n="chev" s={15} /></button>
      {o && <div className="ax-menu"><Link href="/admin/password"><Icon n="key" s={16} />Change password</Link><Link href="/account"><Icon n="users" s={16} />My account</Link><button type="button" onClick={async () => { await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); window.location.href = "/admin/login"; }}><Icon n="logout" s={16} />Sign out</button></div>}
    </div>
  );
}
export function Confirm({ children, msg = "Are you sure?", className = "bt d sm", ...rest }) {
  return <button type="submit" className={className} {...rest} onClick={(e) => { if (!confirm(msg)) e.preventDefault(); }}>{children}</button>;
}
export function ImageInput({ name, current }) {
  const [src, setSrc] = useState(current || "");
  return (<div className="ax-img">{src ? <img src={src} alt="" /> : <img alt="" src="data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='64' height='64'><rect width='64' height='64' fill='%23F1F5F9'/></svg>" />}
    <div style={{ display: "grid", gap: 6, flex: 1 }}><input type="file" name={"file__" + name} accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) setSrc(URL.createObjectURL(f)); }} /><input type="text" name={name} defaultValue={current || ""} placeholder="…or paste an image URL" onChange={(e) => setSrc(e.target.value)} dir="ltr" /></div></div>);
}
const TB = [["B", "bold", "Bold"], ["I", "italic", "Italic"], ["U", "underline", "Underline"], "|", ["H2", "h2", "Heading"], ["H3", "h3", "Sub-heading"], ["¶", "p", "Paragraph"], "|", ["•", "ul", "Bullet list"], ["1.", "ol", "Numbered list"], ["❝", "quote", "Quote"], "|", ["🔗", "link", "Link"], ["🖼", "img", "Image URL"], ["⌫", "clear", "Clear formatting"]];
export function RichEditor({ name, defaultValue = "" }) {
  const ca = useRef(null), src = useRef(null), root = useRef(null); const [code, setCode] = useState(false);
  useEffect(() => { if (ca.current) ca.current.innerHTML = defaultValue; if (src.current) src.current.value = defaultValue; }, []);
  const sync = () => { if (src.current && ca.current) src.current.value = ca.current.innerHTML; };
  const cmd = (c) => {
    ca.current.focus();
    if (c === "h2" || c === "h3" || c === "p") document.execCommand("formatBlock", false, c);
    else if (c === "ul") document.execCommand("insertUnorderedList"); else if (c === "ol") document.execCommand("insertOrderedList");
    else if (c === "quote") document.execCommand("formatBlock", false, "blockquote");
    else if (c === "link") { const u = prompt("Link URL (https://…)"); if (u) document.execCommand("createLink", false, u); }
    else if (c === "img") { const u = prompt("Image URL"); if (u) document.execCommand("insertImage", false, u); }
    else if (c === "clear") { document.execCommand("removeFormat"); document.execCommand("formatBlock", false, "p"); }
    else document.execCommand(c);
    sync();
  };
  return (
    <div className={"ax-ed" + (code ? " code" : "")} ref={root}>
      <div className="tb">{TB.map((t, i) => t === "|" ? <i key={i} /> : <button key={i} type="button" title={t[2]} onMouseDown={(e) => e.preventDefault()} onClick={() => cmd(t[1])}>{t[0]}</button>)}<span style={{ flex: 1 }} /><button type="button" className={code ? "on" : ""} onClick={() => { if (code) { ca.current.innerHTML = src.current.value; } else sync(); setCode(!code); }}>{"</>"} HTML</button></div>
      <div className="ca" ref={ca} contentEditable suppressContentEditableWarning onInput={sync} onBlur={sync} />
      <textarea className="src" ref={src} name={name} spellCheck={false} />
    </div>
  );
}
export function Toggle({ on, action, fields }) {
  return <form action={action} style={{ display: "inline" }}>{Object.entries(fields).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}<button className={"sw-btn" + (on ? " on" : "")} aria-label="Toggle" aria-pressed={!!on} /></form>;
}
// Page tree item with context menu (right-click) as in classic CMS panels.
export function CtxNode({ id, children, items }) {
  const [pos, setPos] = useState(null);
  useEffect(() => { if (!pos) return; const h = () => setPos(null); window.addEventListener("click", h); window.addEventListener("scroll", h, true); return () => { window.removeEventListener("click", h); window.removeEventListener("scroll", h, true); }; }, [pos]);
  return <div onContextMenu={(e) => { e.preventDefault(); setPos({ x: Math.min(e.clientX, window.innerWidth - 230), y: Math.min(e.clientY, window.innerHeight - 320) }); }} style={{ display: "contents" }}>{children}{pos && <div className="ax-ctx" style={{ left: pos.x, top: pos.y }}>{items}</div>}</div>;
}
export function AutoSubmit({ children, ...p }) { return <select {...p} onChange={(e) => e.currentTarget.form.requestSubmit()}>{children}</select>; }
export function CopyBtn({ text, label = "Copy" }) { const [d, setD] = useState(false); return <button type="button" className="bt o sm" onClick={() => { navigator.clipboard?.writeText(text); setD(true); setTimeout(() => setD(false), 1500); }}>{d ? "Copied" : label}</button>; }
export function PrintBtn() { return <button className="bt ax-noprint" onClick={() => window.print()}>Print / Save PDF</button>; }
