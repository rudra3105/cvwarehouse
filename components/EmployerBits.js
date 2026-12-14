"use client";
const post = (body) => fetch("/api/jobs/status", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
export function AppStatus({ id, status }) {
  return <select defaultValue={status} onChange={async (e) => { await post({ kind: "application", id, status: e.target.value }); }}>{[["new", "جديد"], ["shortlisted", "مرشّح"], ["rejected", "مرفوض"], ["hired", "تم التوظيف"]].map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select>;
}
export function CloseJob({ id }) { return <button className="btn sm ghost" onClick={async () => { if (confirm("إغلاق الوظيفة؟")) { await post({ kind: "job", id, status: "closed" }); location.reload(); } }}>إغلاق</button>; }
