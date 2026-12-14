import Link from "next/link";
export default function NF() {
  return <section className="sec"><div className="wrap" style={{ textAlign: "center" }}><h1 className="h2" style={{ margin: "0 auto" }}>الصفحة غير موجودة</h1><p className="sub" style={{ margin: "1rem auto" }}>يبدو أن هذه السيرة ضاعت في المستودع.</p><Link href="/" className="btn clay">العودة للرئيسية</Link></div></section>;
}
