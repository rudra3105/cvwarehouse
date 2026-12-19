import { NextResponse } from "next/server";
import { one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
export const dynamic = "force-dynamic";
export async function GET(_req, { params }) {
  const f = await one("SELECT * FROM files WHERE id=$1", [Number(params.id)]);
  if (!f) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (f.kind === "public") return new NextResponse(f.data, { headers: { "Content-Type": f.mime, "Cache-Control": "public, max-age=86400" } }); // images uploaded in Admin (blog, banners…)
  const u = await currentUser();
  if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  let ok = u.role === "admin" || f.owner_id === u.id;
  if (!ok && f.kind === "cv") { // employer may open CVs attached to applications for their own jobs
    ok = !!(await one("SELECT 1 FROM applications a JOIN jobs j ON j.id=a.job_id WHERE a.file_id=$1 AND j.employer_id=$2", [f.id, u.id]));
  }
  if (!ok) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return new NextResponse(f.data, { headers: { "Content-Type": f.mime, "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(f.name)}` } });
}
