import { Register } from "@/components/AuthForm";
import { enabledProviders } from "@/lib/oauth";
export const dynamic = "force-dynamic";
export const metadata = { title: "إنشاء حساب" };
export default async function Page({ searchParams }) {
  return (<><section className="phead"><div className="wrap"><h1>إنشاء حساب</h1><p>سجّل كباحث عن عمل أو صاحب عمل أو شريك عمولة.</p></div></section><section className="sec"><div className="wrap"><Register type={searchParams?.type} providers={await enabledProviders()} /></div></section></>);
}
