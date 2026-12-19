import { NextResponse } from "next/server";
import { q } from "@/lib/db";
import { importFeed } from "@/lib/feeds";
export const runtime = "nodejs"; export const dynamic = "force-dynamic"; export const maxDuration = 60;
// Called daily by Vercel Cron (vercel.json). Vercel sends "Authorization: Bearer $CRON_SECRET" when CRON_SECRET is set.
export async function GET(req) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const feeds = await q("SELECT * FROM feeds WHERE active"); const out = [];
  for (const f of feeds) out.push({ feed: f.name, ...(await importFeed(f)) });
  await q("UPDATE jobs SET status='expired' WHERE status='live' AND expires_at < now()");
  return NextResponse.json({ ok: true, out });
}
