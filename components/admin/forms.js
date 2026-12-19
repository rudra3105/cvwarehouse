import { q } from "@/lib/db";
import { ImageInput, RichEditor } from "./client";
export async function resolveOpts(f) {
  if (typeof f.opts === "string") return (await q(f.opts)).map((r) => Object.values(r)[0]);
  return f.opts || [];
}
// Renders one field of the declarative schema.
export async function Field({ f, v }) {
  const val = v ?? f.d ?? "";
  let input;
  if (f.t === "bool") input = <label className="ck"><span className="sw"><input type="checkbox" name={f.n} defaultChecked={v === undefined ? !!f.d : !!v} /><i /></span><span>{f.l}</span></label>;
  else if (f.t === "textarea") input = <textarea name={f.n} defaultValue={val} required={!!f.req} />;
  else if (f.t === "html") input = <RichEditor name={f.n} defaultValue={val} />;
  else if (f.t === "image") input = <ImageInput name={f.n} current={val} />;
  else if (f.t === "select") { const o = await resolveOpts(f); input = <select name={f.n} defaultValue={String(val)} required={!!f.req}>{f.t === "select" && !o.some((x) => String(Array.isArray(x) ? x[0] : x) === "") && f.d === undefined && <option value="">—</option>}{o.map((x) => { const [a, b] = Array.isArray(x) ? x : [x, x]; return <option key={a} value={a}>{b}</option>; })}</select>; }
  else if (f.t === "date") input = <input type="date" name={f.n} defaultValue={val ? new Date(val).toISOString().slice(0, 10) : ""} />;
  else input = <input type={f.t === "number" ? "number" : f.t === "email" ? "email" : f.t === "url" ? "url" : f.t === "color" ? "color" : "text"} name={f.n} defaultValue={val} required={!!f.req} dir={["url", "email"].includes(f.t) ? "ltr" : undefined} />;
  if (f.t === "bool") return <div className={"ax-f" + (f.full ? " full" : "")}>{input}{f.help && <small>{f.help}</small>}</div>;
  return <div className={"ax-f" + (f.full || f.t === "html" ? " full" : "")}><label>{f.l}{f.req ? " *" : ""}</label>{input}{f.help && <small>{f.help}</small>}</div>;
}

import { getSetting, getSecret } from "@/lib/settings";
import { saveSettings } from "@/lib/admin-actions2";
import { Icon } from "./ui";
// Declarative settings form: fields = [{h:"Section"}, {p:"help text"}, {k,l,t:text|password|textarea|bool|select|number|color|email,help,ph,def,opts,secret}]
export async function SettingsForm({ fields, back, saveLabel = "Save settings" }) {
  const keys = fields.filter((f) => f.k).map((f) => f.k), bools = fields.filter((f) => f.t === "bool").map((f) => f.k);
  const items = await Promise.all(fields.map(async (f) => {
    if (f.h) return <h3 key={"h" + f.h} className="ax-f full" style={{ fontSize: 15, borderTop: "1px solid #E3E9F0", paddingTop: 18, marginTop: 4 }}>{f.h}</h3>;
    if (f.p) return <p key={f.p} className="ax-f full" style={{ color: "#64748B", marginTop: -8 }}>{f.p}</p>;
    const raw = f.secret ? "" : await getSetting(f.k, f.def ?? ""); const has = f.secret ? !!(await getSecret(f.k)) : false;
    const cls = "ax-f" + (f.full ? " full" : "");
    if (f.t === "bool") return <div key={f.k} className={cls + " full"}><label className="ck"><span className="sw"><input type="checkbox" name={f.k} defaultChecked={raw === "1"} /><i /></span><span>{f.l}</span></label>{f.help && <small>{f.help}</small>}</div>;
    let input;
    if (f.t === "textarea") input = <textarea name={f.k} defaultValue={raw} placeholder={f.ph} rows={f.rows || 4} dir={f.ltr ? "ltr" : undefined} style={f.mono ? { fontFamily: "ui-monospace,Menlo,monospace", fontSize: 13 } : undefined} />;
    else if (f.t === "select") input = <select name={f.k} defaultValue={raw}>{f.opts.map((o) => { const [a, b] = Array.isArray(o) ? o : [o, o]; return <option key={a} value={a}>{b}</option>; })}</select>;
    else input = <input type={f.secret ? "password" : f.t || "text"} name={f.k} defaultValue={raw} placeholder={f.secret ? (has ? "Saved — leave empty to keep the current key" : f.ph || "Paste the key here") : f.ph} autoComplete="off" dir={["email", "url", "password", "number"].includes(f.t) || f.secret || f.ltr ? "ltr" : undefined} />;
    return <div key={f.k} className={cls}><label>{f.l} {f.secret && has && <span className="bg g" style={{ marginLeft: 6 }}>saved</span>}</label>{input}{f.help && <small>{f.help}</small>}</div>;
  }));
  return <form action={saveSettings} className="ax-form"><input type="hidden" name="_keys" value={keys.join(",")} /><input type="hidden" name="_bools" value={bools.join(",")} /><input type="hidden" name="_back" value={back} />{items}<div className="ax-f full"><div><button className="bt g"><Icon n="check" s={16} />{saveLabel}</button></div></div></form>;
}
export const Saved = ({ s }) => s?.saved ? <div className="ax-warn" style={{ background: "#E7F6EE", borderColor: "#BFE5CF", color: "#0b5a32" }}>Saved. Changes are live.</div> : s?.err ? <div className="ax-warn" style={{ background: "#FDE5E2", borderColor: "#F0C4C0", color: "#7a1d15" }}>{s.err}</div> : null;
