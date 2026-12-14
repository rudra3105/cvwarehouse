import { NextResponse } from "next/server";
import { currentUser } from "@/lib/auth";
import { q, one } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req) {
  const u = await currentUser(); if (!u) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  if (b.kind === "application") {
    const a = await one("SELECT a.id FROM applications a JOIN jobs j ON j.id=a.job_id WHERE a.id=$1 AND (j.employer_id=$2 OR $3)", [Number(b.id), u.id, u.role === "admin"]);
    if (!a) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    await q("UPDATE applications SET status=$2 WHERE id=$1", [a.id, ["new", "shortlisted", "rejected", "hired"].includes(b.status) ? b.status : "new"]);
  } else if (b.kind === "job") {
    const j = await one("SELECT id FROM jobs WHERE id=$1 AND (employer_id=$2 OR $3)", [Number(b.id), u.id, u.role === "admin"]);
    if (!j) return NextResponse.json({ error: "forbidden" }, { status: 403 });
    if (b.status === "closed") await q("UPDATE jobs SET status='closed' WHERE id=$1", [j.id]);
  }
  return NextResponse.json({ ok: true });
}
