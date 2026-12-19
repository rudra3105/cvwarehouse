import { Register } from "@/components/AuthForm";
import { enabledProviders } from "@/lib/oauth";
import { q } from "@/lib/db";
export const dynamic = "force-dynamic";
export const metadata = { title: "إنشاء حساب" };
export default async function Page({ searchParams }) {
  return (<><section className="phead"><div className="wrap"><h1>إنشاء حساب</h1><p>سجّل كباحث عن عمل أو صاحب عمل أو شريك عمولة.</p></div></section><section className="sec"><div className="wrap"><Register type={searchParams?.type} providers={await enabledProviders()} cats={(await q("SELECT name FROM categories WHERE active ORDER BY sort,name")).map((c) => c.name)} fields={await q("SELECT id,scope,label,kind,options,required FROM fields WHERE active ORDER BY sort,id")} /></div></section></>);
}
