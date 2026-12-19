"use client";
import { useState } from "react";
export default function Login({ setup }) {
  const [v, setV] = useState({ name: "", email: "", password: "" }); const [m, setM] = useState(""); const [busy, setBusy] = useState(false);
  return (
    <form onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setM("");
      try {
        const r = await fetch(`/api/auth/${setup ? "setup-admin" : "login"}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(v) }); const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Sign-in failed"); if (!setup && j.role !== "admin") { await fetch("/api/auth/logout", { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }); throw new Error("This account is not an administrator."); }
        window.location.href = "/admin";
      } catch (x) { setM(x.message); setBusy(false); }
    }} className="ax-form" style={{ gridTemplateColumns: "1fr" }}>
      {setup && <div className="ax-f"><label>Your name</label><input type="text" value={v.name} onChange={(e) => setV({ ...v, name: e.target.value })} /></div>}
      <div className="ax-f"><label>E-mail</label><input type="email" required dir="ltr" autoComplete="username" value={v.email} onChange={(e) => setV({ ...v, email: e.target.value })} /></div>
      <div className="ax-f"><label>Password{setup ? " (8+ characters)" : ""}</label><input type="password" required minLength={setup ? 8 : 1} dir="ltr" autoComplete={setup ? "new-password" : "current-password"} value={v.password} onChange={(e) => setV({ ...v, password: e.target.value })} /></div>
      <button className="bt g" style={{ height: 44 }} disabled={busy}>{busy ? "Please wait…" : setup ? "Create administrator" : "Sign in"}</button>
      {m && <div className="ax-warn" style={{ background: "#FDE5E2", borderColor: "#F0C4C0", color: "#7a1d15", margin: 0 }}>{m}</div>}
    </form>
  );
}
