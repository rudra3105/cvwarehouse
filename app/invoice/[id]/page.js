import { notFound } from "next/navigation";
import { one } from "@/lib/db";
import { currentUser } from "@/lib/auth";
import { allSettings } from "@/lib/settings";
import { PrintBtn } from "@/components/admin/client";
export const dynamic = "force-dynamic";
export const metadata = { title: "Invoice", robots: { index: false } };
export default async function Page({ params }) {
  const u = await currentUser(); if (!u) notFound();
  const o = await one("SELECT * FROM orders WHERE id=$1 AND status='paid'", [Number(params.id) || 0]);
  if (!o || !(u.role === "admin" || o.user_id === u.id || o.email === u.email)) notFound();
  const s = await allSettings(); const net = Number(o.amount_aed) - Number(o.discount_aed), vat = parseFloat(s.inv_vat_percent || "0") || 0, vatAmt = vat ? net - net / (1 + vat / 100) : 0;
  const no = (s.invoice_prefix || "INV-") + String(o.id).padStart(5, "0"); const fmt = (n) => Number(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  return (
    <div style={{ background: "#F1F5F9", minHeight: "100vh", padding: "32px 16px", direction: "ltr", fontFamily: "system-ui,'IBM Plex Sans Arabic',sans-serif", color: "#0F1B2A" }}>
      <style>{`@media print{body>*:not(.inv){display:none!important}header,footer,.wa,nav{display:none!important}.inv{box-shadow:none!important;margin:0!important}}`}</style>
      <div className="inv" style={{ maxWidth: 780, margin: "0 auto", background: "#fff", borderRadius: 16, padding: 44, boxShadow: "0 8px 40px rgba(15,27,42,.1)" }}>
        <div style={{ display: "flex", justifyContent: "space-between", gap: 20, flexWrap: "wrap", borderBottom: "3px solid #0878B8", paddingBottom: 22 }}>
          <div><div style={{ fontSize: 24, fontWeight: 800, color: "#0878B8" }}>{s.inv_company || s.site_name || "CV Warehouse"}</div><div style={{ whiteSpace: "pre-line", color: "#64748B", marginTop: 6, fontSize: 13.5 }}>{s.inv_address}</div>{s.inv_tax_id && <div style={{ fontSize: 13.5, marginTop: 4 }}>Tax ID: {s.inv_tax_id}</div>}</div>
          <div style={{ textAlign: "right" }}><div style={{ fontSize: 30, fontWeight: 800, letterSpacing: ".04em" }}>INVOICE</div><div style={{ color: "#64748B" }}>No. <b style={{ color: "#0F1B2A" }}>{no}</b></div><div style={{ color: "#64748B" }}>Date: {new Date(o.paid_at || o.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })}</div></div>
        </div>
        <div style={{ margin: "26px 0" }}><div style={{ color: "#64748B", fontSize: 12, textTransform: "uppercase", letterSpacing: ".06em" }}>Billed to</div><div style={{ fontWeight: 700, marginTop: 4 }}>{o.name || o.email}</div><div style={{ color: "#475569" }}>{o.email}{o.phone ? ` · ${o.phone}` : ""}</div></div>
        <table style={{ width: "100%", borderCollapse: "collapse" }}><thead><tr style={{ background: "#F1F5F9", textAlign: "left" }}><th style={{ padding: 12 }}>Description</th><th style={{ padding: 12, textAlign: "right" }}>Amount (AED)</th></tr></thead><tbody>
          <tr><td style={{ padding: 12, borderBottom: "1px solid #E3E9F0" }}>{o.title}<div style={{ color: "#64748B", fontSize: 12.5 }}>Order #{o.id} · paid via {o.provider || "—"}</div></td><td style={{ padding: 12, textAlign: "right", borderBottom: "1px solid #E3E9F0" }}>{fmt(o.amount_aed)}</td></tr>
          {Number(o.discount_aed) > 0 && <tr><td style={{ padding: 12, color: "#088848" }}>Discount{o.coupon ? ` (${o.coupon})` : ""}</td><td style={{ padding: 12, textAlign: "right", color: "#088848" }}>− {fmt(o.discount_aed)}</td></tr>}
        </tbody></table>
        <div style={{ marginLeft: "auto", maxWidth: 300, marginTop: 18 }}>{vat > 0 && <div style={{ display: "flex", justifyContent: "space-between", color: "#64748B", padding: "4px 0" }}><span>Includes VAT {vat}%</span><span>{fmt(vatAmt)}</span></div>}<div style={{ display: "flex", justifyContent: "space-between", fontSize: 20, fontWeight: 800, padding: "10px 0", borderTop: "2px solid #0F1B2A" }}><span>Total paid</span><span>AED {fmt(net)}</span></div></div>
        <p style={{ color: "#64748B", fontSize: 13, marginTop: 28 }}>{s.inv_note || "Thank you for your business."}{s.inv_email ? ` — ${s.inv_email}` : ""}</p>
        <div style={{ marginTop: 20 }}><PrintBtn /></div>
      </div>
    </div>);
}
