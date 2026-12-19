import { q, one } from "./db";
import { sendMail } from "./mail";
import { getSetting } from "./settings";

const list = (v) => String(v || "").split(/[,،\n]/).map((x) => x.trim()).filter(Boolean);
const base = () => process.env.NEXT_PUBLIC_SITE_URL || "";

// Who may use AutoPilot: admins, anyone while "autopilot_free" is on, or customers with a paid AutoPilot plan.
export async function autopilotAllowed(u) {
  if (!u) return false;
  if (u.role === "admin") return true;
  if ((await getSetting("autopilot_free", "0")) === "1") return true;
  return !!(await one("SELECT 1 AS x FROM campaigns WHERE user_id=$1 AND status IN ('pending','active')", [u.id]));
}

function matches(p, j) {
  const hay = `${j.title} ${j.descr || ""} ${j.skills || ""} ${j.company || ""}`.toLowerCase();
  const kws = list(p.keywords).map((x) => x.toLowerCase()), ex = list(p.exclude).map((x) => x.toLowerCase());
  if (ex.some((x) => hay.includes(x))) return false;
  if (kws.length && !kws.some((x) => hay.includes(x))) return false;
  const cats = list(p.categories); if (cats.length && !cats.includes(j.sector)) return false;
  const cities = list(p.cities).map((x) => x.toLowerCase()); if (cities.length && !cities.some((c) => `${j.city} ${j.state}`.toLowerCase().includes(c))) return false;
  const types = list(p.types); if (types.length && !types.includes(j.type)) return false;
  return true;
}

const fill = (t, j, u) => String(t || "").replaceAll("{job}", j.title).replaceAll("{company}", j.company || "").replaceAll("{name}", u.name || "");

async function applyFor(p, u, j) {
  if (j.apply_mode === "url") { // external site: cannot be submitted by us — queue it for the candidate
    await q("INSERT INTO autopilot_matches(user_id,job_id,status,note) VALUES($1,$2,'manual',$3) ON CONFLICT DO NOTHING", [u.id, j.id, j.apply_target || ""]);
    return "manual";
  }
  const cv = p.cv_file || (await one("SELECT id FROM files WHERE owner_id=$1 AND kind='cv' ORDER BY id DESC LIMIT 1", [u.id]))?.id;
  if (!cv) { await q("INSERT INTO autopilot_matches(user_id,job_id,status,note) VALUES($1,$2,'skipped','no CV') ON CONFLICT DO NOTHING", [u.id, j.id]); return "skipped"; }
  const answers = { message: fill(p.cover, j, u).slice(0, 1500), via: "AutoPilot" };
  for (const qq of j.questions || []) answers[qq] = (p.answer || "راجع سيرتي الذاتية المرفقة").slice(0, 500);
  const ins = await q("INSERT INTO applications(job_id,user_id,name,email,phone,answers,file_id,auto) SELECT $1,$2,$3,$4,$5,$6,$7,TRUE WHERE NOT EXISTS (SELECT 1 FROM applications WHERE job_id=$1 AND user_id=$2) RETURNING id",
    [j.id, u.id, u.name, u.email, u.phone, JSON.stringify(answers), cv]);
  await q("INSERT INTO autopilot_matches(user_id,job_id,status) VALUES($1,$2,'applied') ON CONFLICT DO NOTHING", [u.id, j.id]);
  if (ins.length) {
    const to = j.apply_mode === "email" && j.apply_target ? j.apply_target : j.employer_email;
    if (to) await sendMail({ to, subject: `طلب جديد: ${j.title}`, html: `<p>${u.name} (${u.email}) تقدّم لوظيفة ${j.title}${j.apply_mode === "email" ? " — السيرة متاحة في لوحة صاحب العمل" : ""}.</p><p><a href="${base()}/account/jobs">فتح الطلبات</a></p>` });
  }
  return "applied";
}

// Runs the engine. jobId → only that job (called when a job goes live); otherwise every live job from the last 14 days.
export async function runAutopilot({ jobId = null, userId = null } = {}) {
  const profiles = await q(`SELECT a.*, u.name, u.email, u.phone, u.role FROM autopilot a JOIN users u ON u.id=a.user_id WHERE a.active ${userId ? "AND a.user_id=" + Number(userId) : ""}`);
  const jobs = await q(`SELECT j.*, e.email AS employer_email FROM jobs j LEFT JOIN users e ON e.id=j.employer_id WHERE j.status='live' AND (j.expires_at IS NULL OR j.expires_at>now()) ${jobId ? "AND j.id=" + Number(jobId) : "AND j.created_at > now() - interval '14 days'"} ORDER BY j.id DESC LIMIT 300`);
  const out = { users: 0, applied: 0, manual: 0, skipped: 0 };
  for (const p of profiles) {
    const u = { id: p.user_id, name: p.name, email: p.email, phone: p.phone, role: p.role };
    if (!(await autopilotAllowed(u))) continue;
    out.users++;
    const [{ n }] = await q("SELECT COUNT(*)::int AS n FROM autopilot_matches WHERE user_id=$1 AND status='applied' AND at > now() - interval '1 day'", [u.id]);
    let left = Math.max(0, (p.daily_limit || 10) - n), did = [];
    for (const j of jobs) {
      if (j.employer_id === u.id || !matches(p, j)) continue;
      if (await one("SELECT 1 AS x FROM autopilot_matches WHERE user_id=$1 AND job_id=$2", [u.id, j.id])) continue;
      if (j.apply_mode !== "url" && left <= 0) continue;
      const r = await applyFor(p, u, j); out[r]++; if (r === "applied") { left--; did.push(j); }
    }
    await q("UPDATE autopilot SET last_run=now() WHERE user_id=$1", [u.id]);
    if (did.length && p.notify) await sendMail({ to: u.email, subject: `AutoPilot قدّم لك على ${did.length} وظيفة`, html: `<p>قدّم AutoPilot نيابةً عنك على:</p><ul>${did.map((j) => `<li>${j.title} — ${j.company}</li>`).join("")}</ul><p><a href="${base()}/account/autopilot">سجل AutoPilot</a></p>` });
  }
  return out;
}
