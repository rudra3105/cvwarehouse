import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { one } from "@/lib/db";
import { getSetting } from "@/lib/settings";
import { notifyAdmin } from "@/lib/mail";
import { notifyAlerts } from "@/lib/alerts";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const u = await currentUser();
  if (!u || !["employer", "admin"].includes(u.role)) return NextResponse.json({ error: "سجّل الدخول بحساب صاحب عمل" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const s = (v, n = 200) => String(v ?? "").trim().slice(0, n);
  if (s(b.title).length < 3 || s(b.descr, 5000).length < 20) return NextResponse.json({ error: "أدخل المسمى ووصفاً كافياً" }, { status: 400 });
  const auto = (await getSetting("auto_approve_jobs", "0")) === "1" || u.role === "admin";
  const apply = ["internal", "email", "url"].includes(b.apply_mode) ? b.apply_mode : "internal";
  const target = s(b.apply_target, 300);
  if (apply === "url" && !/^https?:\/\//.test(target)) return NextResponse.json({ error: "رابط التقديم غير صالح" }, { status: 400 });
  const qs = String(b.questions || "").split("\n").map((x) => x.trim()).filter(Boolean).slice(0, 8);
  const j = await one(
    `INSERT INTO jobs(employer_id,title,descr,company,sector,type,city,state,salary,currency,period,apply_mode,apply_target,questions,skills,deadline,status,expires_at)
     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,CASE WHEN $17='live' THEN now() + ($18 * interval '1 day') END) RETURNING id,status`,
    [u.id, s(b.title), s(b.descr, 5000), s(b.company) || u.org, s(b.sector), s(b.type), s(b.city), s(b.state), s(b.salary, 40), s(b.currency, 5) || "AED", s(b.period, 20), apply, target, JSON.stringify(qs), s(b.skills, 300), b.deadline || null, auto ? "live" : "pending", parseInt(await getSetting("job_expiry_days", "15"), 10) || 15]);
  if (auto) await notifyAlerts(j.id).catch(() => {});
  if (!auto) await notifyAdmin("وظيفة جديدة بانتظار الموافقة", `<p>${s(b.title)} — ${s(b.company) || u.org}</p>`);
  return NextResponse.json({ ok: true, id: j.id, status: j.status });
}
