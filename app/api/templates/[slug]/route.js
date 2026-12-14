import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { buildResume } from "@/lib/resume-docx";
export const runtime = "nodejs"; export const dynamic = "force-dynamic";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
export async function GET(_req, { params }) {
  const t = await one("SELECT * FROM templates WHERE slug=$1 AND active", [params.slug]);
  if (!t) return NextResponse.json({ error: "not found" }, { status: 404 });
  const u = await currentUser();
  let buf, name = `${t.slug}.docx`;
  if (t.tier === "free") {
    const jar = cookies(); const seen = (jar.get("cvw_tpl")?.value || "").split(",").filter(Boolean);
    if (!seen.includes(t.slug) && seen.length >= 2 && !u) return NextResponse.json({ error: "limit", message: "لقد استخدمت القالبين المجانيين. سجّل الدخول (مجاناً) لتنزيل المزيد." }, { status: 402 });
    if (!seen.includes(t.slug)) jar.set("cvw_tpl", [...seen, t.slug].join(","), { path: "/", maxAge: 60 * 60 * 24 * 365, httpOnly: true, sameSite: "lax" });
    buf = await buildResume(t.config || {});
  } else {
    const paid = u && t.sku && (u.role === "admin" || (await one("SELECT 1 AS x FROM orders WHERE status='paid' AND sku=$1 AND (user_id=$2 OR email=$3)", [t.sku, u.id, u.email])));
    if (!paid) return NextResponse.json({ error: "locked", message: "هذا القالب مدفوع." }, { status: 402 });
    if (t.file_id) { const f = await one("SELECT * FROM files WHERE id=$1", [t.file_id]); return new NextResponse(f.data, { headers: { "Content-Type": f.mime, "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}` } }); }
    buf = await buildResume(t.config || {});
  }
  return new NextResponse(buf, { headers: { "Content-Type": DOCX, "Content-Disposition": `attachment; filename="${name}"` } });
}
