import Link from "next/link";
import { one } from "@/lib/db";
import { orderToken } from "@/lib/orders";
import { getSetting } from "@/lib/settings";
import { waLink } from "@/lib/content";
export const dynamic = "force-dynamic";
export const metadata = { title: "تم استلام طلبك" };
export default async function Page({ searchParams }) {
  const id = Number(searchParams?.order);
  const o = id && (await orderToken(id)) === searchParams?.t ? await one("SELECT id,title,status,provider,amount_aed,discount_aed FROM orders WHERE id=$1", [id]) : null;
  const instr = await getSetting("manual_instructions", "سنتواصل معك عبر واتساب لإتمام الدفع بالتحويل البنكي أو أي وسيلة مناسبة.");
  return (
    <>
      <section className="phead"><div className="wrap"><h1>{o?.status === "paid" ? "تم الدفع بنجاح" : o ? "تم استلام طلبك" : "الطلب غير موجود"}</h1></div></section>
      <section className="sec"><div className="wrap" style={{ maxWidth: 680 }}>
        {o ? (
          <div className="form">
            <p><b>الطلب #{o.id}</b> — {o.title}</p>
            {o.status === "paid" ? <p>تم تأكيد الدفع وبدأنا العمل. تابع حالة الطلب والملفات من حسابك.</p> : <><p>الطلب بانتظار الدفع.</p><p className="note">{instr}</p><a className="btn clay" href={waLink(`بخصوص الطلب #${o.id}`)} target="_blank" rel="noopener noreferrer">راسلنا عبر واتساب</a></>}
            <Link className="btn" href="/account">حسابي</Link>
            <p className="note">ملاحظة: أُنشئ لك حساب بهذا البريد. اختر «نسيت كلمة المرور» لتعيين كلمة مرور إن لم يكن لديك حساب.</p>
          </div>
        ) : <Link className="btn" href="/">العودة للرئيسية</Link>}
      </div></section>
    </>
  );
}
