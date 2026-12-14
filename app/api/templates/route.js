import { NextResponse } from "next/server";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function GET() { return NextResponse.json(await q("SELECT slug,name,tier,grp,sku,config FROM templates WHERE active ORDER BY id")); }
