import { q, one } from "./db";
import { getSetting } from "./settings";
import { notifyAlerts } from "./alerts";
const dec = (s) => s.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/&amp;/g, "&");
const tag = (x, t) => { const m = x.match(new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, "i")); return m ? dec(m[1]).trim() : ""; };
const text = (h) => h.replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|li|div|h\d)>/gi, "\n").replace(/<[^>]+>/g, "").replace(/\n{3,}/g, "\n\n").trim();
export async function importFeed(f) {
  let added = 0, err = "";
  try {
    if (!/^https?:\/\//i.test(f.url)) throw new Error("Feed URL must start with http(s)://");
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    const r = await fetch(f.url, { signal: ctl.signal, headers: { "User-Agent": "CVWarehouseFeedBot/1.0" } }); clearTimeout(t);
    if (!r.ok) throw new Error("HTTP " + r.status);
    const xml = await r.text(); const items = [...xml.matchAll(/<item[\s>][\s\S]*?<\/item>/gi)].map((m) => m[0]).slice(0, 100);
    if (!items.length) throw new Error("No <item> elements found (RSS 2.0 expected)");
    const days = parseInt(await getSetting("job_expiry_days", "15"), 10) || 15;
    for (const it of items) {
      const title = text(tag(it, "title")).slice(0, 200), link = tag(it, "link") || tag(it, "guid"), ext = (tag(it, "guid") || link).slice(0, 300);
      if (!title || !/^https?:\/\//.test(link)) continue;
      if (await one("SELECT 1 FROM jobs WHERE source=$1 AND ext_id=$2", [f.name, ext])) continue;
      const row = await one(`INSERT INTO jobs(title,descr,company,sector,type,city,apply_mode,apply_target,status,expires_at,source,ext_id)
        VALUES($1,$2,$3,$4,'دوام كامل',$5,'url',$6,'live', now() + ($7 * interval '1 day'),$8,$9) RETURNING id`,
        [title, text(tag(it, "description") || tag(it, "content:encoded")).slice(0, 6000), (text(tag(it, "company") || tag(it, "author") || tag(it, "source")) || f.company || f.name).slice(0, 120), f.category || "", (text(tag(it, "location") || tag(it, "city")) || f.city || "").slice(0, 80), link, days, f.name, ext]);
      added++; await notifyAlerts(row.id).catch(() => {});
    }
  } catch (e) { err = String(e.message || e).slice(0, 200); }
  await q("UPDATE feeds SET last_run=now(), last_count=$2, last_error=$3 WHERE id=$1", [f.id, added, err]);
  return { added, err };
}
