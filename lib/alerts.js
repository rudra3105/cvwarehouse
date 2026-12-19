import { q, one } from "./db";
import { sendMail } from "./mail";
import { runAutopilot } from "./autopilot";
// E-mails subscribers whose alert matches a newly live job (best effort; silent when no mail provider).
export async function notifyAlerts(jobId) {
  const j = await one("SELECT * FROM jobs WHERE id=$1 AND status='live'", [jobId]); if (!j) return 0;
  const subs = await q(`SELECT DISTINCT email FROM job_alerts WHERE active
    AND (keyword='' OR $1 ILIKE '%'||keyword||'%' OR $2 ILIKE '%'||keyword||'%')
    AND (category='' OR category=$3) AND (city='' OR $4 ILIKE '%'||city||'%') LIMIT 200`, [j.title, j.descr || "", j.sector || "", j.city || ""]);
  await runAutopilot({ jobId }).catch((e) => console.error("autopilot", e));
  const base = process.env.NEXT_PUBLIC_SITE_URL || "";
  let n = 0;
  for (const s of subs) { if (await sendMail({ to: s.email, subject: `وظيفة جديدة: ${j.title}`, html: `<p><b>${j.title}</b> — ${j.company} · ${j.city}</p><p><a href="${base}/jobs/${j.id}">عرض الوظيفة والتقديم</a></p><p style="color:#888;font-size:12px">لإلغاء التنبيهات: <a href="${base}/api/alerts?off=${encodeURIComponent(s.email)}">اضغط هنا</a></p>` })) n++; }
  return n;
}
