import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { one, q } from "@/lib/db";
import { saveFile } from "@/lib/files";
import { sendMail } from "@/lib/mail";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
export async function POST(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "سجّل الدخول أولاً" }, { status: 401 });
  try {
    const fd = await req.formData();
    const j = await one("SELECT j.*, e.email AS employer_email FROM jobs j LEFT JOIN users e ON e.id=j.employer_id WHERE j.id=$1 AND j.status='live'", [Number(fd.get("job_id"))]);
    if (!j) return NextResponse.json({ error: "الوظيفة غير متاحة" }, { status: 404 });
    if (await one("SELECT 1 AS x FROM applications WHERE job_id=$1 AND user_id=$2", [j.id, u.id])) return NextResponse.json({ error: "قدّمت مسبقاً" }, { status: 400 });
    const cv = fd.get("cv"); if (!cv?.size) return NextResponse.json({ error: "أرفق سيرتك" }, { status: 400 });
    const fid = await saveFile(cv, { owner: u.id, kind: "cv" });
    const answers = { message: String(fd.get("message") || "").slice(0, 1500) };
    (j.questions || []).forEach((qq, i) => { answers[qq] = String(fd.get(`q${i}`) || "").slice(0, 500); });
    await q("INSERT INTO applications(job_id,user_id,name,email,phone,answers,file_id) VALUES($1,$2,$3,$4,$5,$6,$7)", [j.id, u.id, u.name, u.email, u.phone, JSON.stringify(answers), fid]);
    if (j.apply_mode === "email" && j.apply_target) await sendMail({ to: j.apply_target, subject: `طلب جديد: ${j.title}`, html: `<p>${u.name} (${u.email}) تقدّم لوظيفة ${j.title}. السيرة متاحة في لوحة صاحب العمل.</p>` });
    else if (j.employer_email) await sendMail({ to: j.employer_email, subject: `طلب جديد: ${j.title}`, html: `<p>${u.name} (${u.email}) تقدّم لوظيفة ${j.title}. افتح <a href="${process.env.NEXT_PUBLIC_SITE_URL || ""}/account/jobs">لوحتك</a>.</p>` });
    return NextResponse.json({ ok: true });
  } catch (e) { return NextResponse.json({ error: e.message }, { status: 400 }); }
}
