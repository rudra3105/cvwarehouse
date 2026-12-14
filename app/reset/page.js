import { Reset } from "@/components/AuthForm";
export const metadata = { title: "كلمة مرور جديدة" };
export default function Page({ searchParams }) { return (<><section className="phead"><div className="wrap"><h1>كلمة مرور جديدة</h1></div></section><section className="sec"><div className="wrap"><Reset token={searchParams?.token || ""} /></div></section></>); }
