import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { saveFile } from "@/lib/files";
import { autopilotAllowed, runAutopilot } from "@/lib/autopilot";
export const runtime = "nodejs"; export const dynamic = "force-dynamic"; export const maxDuration = 60;
const s = (v, n = 500) => String(v || "").trim().slice(0, n);
export async function POST(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "سجّل الدخول أولاً" }, { status: 401 });
  if (u.role === "employer") return NextResponse.json({ error: "AutoPilot للباحثين عن عمل" }, { status: 403 });
  if (!(await autopilotAllowed(u))) return NextResponse.json({ error: "AutoPilot متاح مع باقة AutoPilot. اطّلع على الأسعار." }, { status: 402 });
  const fd = await req.formData(); const act = s(fd.get("action"), 20);
  if (act === "run") { const r = await runAutopilot({ userId: u.id }); return NextResponse.json({ ok: true, ...r }); }
  const cur = await one("SELECT * FROM autopilot WHERE user_id=$1", [u.id]);
  if (act === "toggle") {
    if (!cur) return NextResponse.json({ error: "احفظ إعداداتك أولاً" }, { status: 400 });
    await q("UPDATE autopilot SET active=NOT active, started_at=CASE WHEN active THEN started_at ELSE now() END WHERE user_id=$1", [u.id]);
    return NextResponse.json({ ok: true });
  }
  let cv = cur?.cv_file || null; const f = fd.get("cv");
  if (f && f.size) { try { cv = await saveFile(f, { owner: u.id, kind: "cv" }); } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); } }
  const lim = Math.min(30, Math.max(1, parseInt(fd.get("daily_limit"), 10) || 10));
  const vals = [u.id, s(fd.get("keywords"), 300), s(fd.get("categories"), 300), s(fd.get("cities"), 300), s(fd.get("types"), 200), s(fd.get("exclude"), 300), s(fd.get("cover"), 1500), s(fd.get("answer"), 300), cv, lim, fd.get("notify") === "on"];
  await q(`INSERT INTO autopilot(user_id,keywords,categories,cities,types,exclude,cover,answer,cv_file,daily_limit,notify) VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
    ON CONFLICT (user_id) DO UPDATE SET keywords=$2,categories=$3,cities=$4,types=$5,exclude=$6,cover=$7,answer=$8,cv_file=$9,daily_limit=$10,notify=$11`, vals);
  if (!cur && !(await one("SELECT 1 AS x FROM files WHERE id=$1", [cv || 0]))) return NextResponse.json({ ok: true, warn: "ارفع سيرتك الذاتية ليتمكن AutoPilot من التقديم." });
  return NextResponse.json({ ok: true });
}
