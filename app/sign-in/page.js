import { SignIn } from "@/components/AuthForm";
import { enabledProviders } from "@/lib/oauth";
export const dynamic = "force-dynamic";
export const metadata = { title: "تسجيل الدخول" };
export default async function Page({ searchParams }) {
  return (<><section className="phead"><div className="wrap"><h1>تسجيل الدخول</h1><p>ادخل إلى حسابك كمرشح أو صاحب عمل.</p></div></section><section className="sec"><div className="wrap"><SignIn next={searchParams?.next} error={searchParams?.error} providers={await enabledProviders()} /></div></section></>);
}
