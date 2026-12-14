import { redirect } from "next/navigation";
import { AdminLogin } from "@/components/AuthForm";
import { one } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "دخول المدير", robots: { index: false } };
export default async function Page() {
  const has = await one("SELECT 1 AS x FROM users WHERE role='admin'");
  return (<section className="sec"><div className="wrap"><AdminLogin setup={!has} /></div></section>);
}
