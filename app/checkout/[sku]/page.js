import { notFound } from "next/navigation";
import { getProduct } from "@/lib/orders";
import { providers } from "@/lib/pay";
import { currentUser } from "@/lib/auth";
import CheckoutForm from "@/components/CheckoutForm";
export const dynamic = "force-dynamic";
export const metadata = { title: "إتمام الطلب" };
export default async function Page({ params, searchParams }) {
  const p = await getProduct(params.sku);
  if (!p || !p.active) notFound();
  const [prov, user] = await Promise.all([providers(), currentUser()]);
  return (
    <>
      <section className="phead"><div className="wrap"><h1>إتمام الطلب</h1><p>{p.name}</p></div></section>
      <section className="sec"><div className="wrap" style={{ maxWidth: 760 }}>
        {searchParams?.cancelled && <div className="msg err" style={{ padding: "1rem", marginBottom: "1rem" }}>أُلغي الدفع. يمكنك المحاولة مجدداً.</div>}
        <CheckoutForm product={{ sku: p.sku, name: p.name, price: Number(p.price_aed), intake: p.intake, descr: p.descr }} providers={prov} user={user ? { name: user.name, email: user.email, phone: user.phone } : null} jobId={searchParams?.job || ""} />
      </div></section>
    </>
  );
}
