"use client";
import { useState } from "react";
export function Logout() { return <button className="btn sm ghost" onClick={async () => { await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); window.location.href = "/"; }}>تسجيل الخروج</button>; }
export function Profile({ u }) {
  const [m, setM] = useState("");
  return (
    <form className="form" onSubmit={async (e) => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.currentTarget)); const r = await fetch("/api/auth/profile", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(d) }); const j = await r.json(); setM(r.ok ? "تم الحفظ" : j.error); }}>
      <label>الاسم<input name="name" defaultValue={u.name} /></label>
      <label>الهاتف<input name="phone" defaultValue={u.phone} dir="ltr" /></label>
      <label>القطاع<input name="sector" defaultValue={u.sector} /></label>
      {u.role !== "candidate" && <label>المنظمة<input name="org" defaultValue={u.org} /></label>}
      <label>كلمة مرور جديدة (اختياري)<input name="password" type="password" dir="ltr" minLength={8} autoComplete="new-password" /></label>
      <button className="btn sm">حفظ</button>{m && <div className="msg ok">{m}</div>}
    </form>
  );
}
export function ClaimReward() {
  const [m, setM] = useState("");
  return <div style={{ margin: "1rem 0" }}><p><b>حققت الهدف! اختر مكافأتك:</b></p><div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>{[["cvd", "توزيع سيرة (400 درهم)"], ["autopilot", "شهر AutoPilot (250 درهم)"]].map(([k, l]) => <button key={k} className="btn sm clay" onClick={async () => { const r = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "claim", choice: k }) }); setM(r.ok ? "أُرسل الطلب للمراجعة" : "تعذّر الإرسال"); setTimeout(() => location.reload(), 900); }}>{l}</button>)}</div>{m && <p className="note">{m}</p>}</div>;
}
