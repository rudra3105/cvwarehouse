import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
const esc = (s) => String(s ?? "").replace(/[<>&"]/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;" }[c]));
export async function GET(req) {
  const base = process.env.NEXT_PUBLIC_SITE_URL || new URL(req.url).origin;
  const jobs = await q("SELECT * FROM jobs WHERE status='live' AND (expires_at IS NULL OR expires_at>now()) ORDER BY created_at DESC LIMIT 100");
  const items = jobs.map((j) => `<item><title>${esc(j.title)} - ${esc(j.company)}</title><link>${base}/jobs/${j.id}</link><guid>${base}/jobs/${j.id}</guid><pubDate>${new Date(j.created_at).toUTCString()}</pubDate><description>${esc(j.descr.slice(0, 300))}</description></item>`).join("");
  return new Response(`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>وظائف</title><link>${base}/find-jobs</link><description>أحدث الوظائف</description>${items}</channel></rss>`, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
