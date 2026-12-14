"use client";
import { useState } from "react";

const C = {
  uae: { n: "الإمارات", cur: "AED", div: 30, min: 1, tiers: [[5, 21], [Infinity, 30]], cap: 24, resign: null },
  ksa: { n: "السعودية", cur: "SAR", div: 30, min: 0, tiers: [[5, 15], [Infinity, 30]], cap: null, resign: [[2, 0], [5, 1 / 3], [10, 2 / 3], [Infinity, 1]] },
  qatar: { n: "قطر", cur: "QAR", div: 30, min: 1, tiers: [[Infinity, 21]], cap: null, resign: null },
  bahrain: { n: "البحرين", cur: "BHD", div: 30, min: 0, tiers: [[3, 15], [Infinity, 30]], cap: null, resign: null },
  oman: { n: "عُمان", cur: "OMR", div: 30, min: 1, tiers: [[3, 15], [Infinity, 30]], cap: null, resign: null },
  kuwait: { n: "الكويت", cur: "KWD", div: 26, min: 0, tiers: [[5, 15], [Infinity, 30]], cap: 18, resign: [[3, 0], [5, 0.5], [10, 2 / 3], [Infinity, 1]] },
};
const OMAN_CUT = new Date("2023-07-31");
const f = (n, d = 2) => (Math.round(n * 10 ** d) / 10 ** d).toLocaleString("en-US", { maximumFractionDigits: d });

function tierDays(years, tiers) {
  let left = years, prev = 0; const rows = [];
  for (const [upto, d] of tiers) {
    const span = Math.min(left, upto - prev);
    if (span > 0) rows.push([span, d]);
    left -= span; prev = upto; if (left <= 0) break;
  }
  return rows;
}

export function calcGratuity({ country, start, end, reason, basic, unpaid = 0, leave = 0, owed = 0 }) {
  const c = C[country];
  const s = new Date(start), e = new Date(end);
  if (!(e > s)) return { error: "تاريخ النهاية يجب أن يكون بعد تاريخ البداية" };
  const days = (e - s) / 864e5 - Math.max(0, unpaid);
  const years = Math.max(0, days) / 365.25;
  const rows = [];
  let g = 0, note = "";
  if (country === "oman" && s < OMAN_CUT && e > OMAN_CUT) {
    const before = Math.max(0, (OMAN_CUT - s) / 864e5 - Math.max(0, unpaid)) / 365.25;
    const after = Math.max(0, years - before);
    for (const [span, d] of tierDays(before, c.tiers)) { rows.push([`خدمة قبل 31 يوليو 2023: ${f(span)} سنة × ${d} يوماً`, span * d * (basic / 30)]); }
    rows.push([`خدمة بعد 31 يوليو 2023: ${f(after)} سنة × شهر`, after * basic]);
  } else if (country === "oman" && s >= OMAN_CUT) {
    rows.push([`${f(years)} سنة × شهر واحد`, years * basic]);
  } else if (country === "kuwait") {
    const first = Math.min(years, 5), rest = Math.max(0, years - 5);
    rows.push([`أول 5 سنوات: ${f(first)} × 15 يوماً (القسمة على 26)`, first * 15 * (basic / 26)]);
    if (rest) rows.push([`بعد 5 سنوات: ${f(rest)} × شهر`, rest * basic]);
  } else {
    for (const [span, d] of tierDays(years, c.tiers)) rows.push([`${f(span)} سنة × ${d} يوماً`, span * d * (basic / c.div)]);
  }
  g = rows.reduce((a, r) => a + r[1], 0);
  if (years < c.min) { g = 0; note = `لا تُستحق المكافأة قبل إتمام ${c.min} سنة خدمة.`; }
  if (c.cap && g > basic * c.cap) { g = basic * c.cap; note = `طُبّق السقف: ${c.cap} شهراً.`; }
  if (reason === "resigned" && c.resign && g > 0) {
    const r = c.resign.find(([upto]) => years < upto)[1];
    g *= r; note += ` استقالة: تُستحق ${f(r * 100, 0)}% بحسب مدة الخدمة.`;
  }
  const leavePay = Math.max(0, leave) * (basic / 30);
  return { years, rows, g, note, leavePay, owed: Math.max(0, owed), total: g + leavePay + Math.max(0, owed), cur: c.cur };
}

export default function Gratuity() {
  const [v, setV] = useState({ country: "uae", start: "2018-01-01", end: "2025-01-01", reason: "dismissed", basic: 8000, unpaid: 0, leave: 0, owed: 0 });
  const set = (k) => (e) => setV({ ...v, [k]: e.target.type === "number" ? +e.target.value : e.target.value });
  const r = calcGratuity(v);
  const [copied, setCopied] = useState(false);
  const summary = r.error ? "" : `مكافأة نهاية الخدمة (${C[v.country].n}): ${f(r.g)} ${r.cur} — مدة الخدمة ${f(r.years)} سنة. الإجمالي مع الإجازة والمستحقات: ${f(r.total)} ${r.cur}`;
  return (
    <div>
      <div className="form">
        <div className="row">
          <label>الدولة<select value={v.country} onChange={set("country")}>{Object.entries(C).map(([k, x]) => <option key={k} value={k}>{x.n} ({x.cur})</option>)}</select></label>
          <label>سبب انتهاء الخدمة<select value={v.reason} onChange={set("reason")}><option value="dismissed">إنهاء من صاحب العمل / انتهاء العقد</option><option value="resigned">استقالة</option></select></label>
        </div>
        <div className="row">
          <label>أول يوم عمل<input type="date" value={v.start} onChange={set("start")} dir="ltr" /></label>
          <label>آخر يوم عمل<input type="date" value={v.end} onChange={set("end")} dir="ltr" /></label>
        </div>
        <div className="row">
          <label>الراتب الأساسي الشهري ({C[v.country].cur})<input type="number" min="0" value={v.basic} onChange={set("basic")} dir="ltr" /></label>
          <label>أيام إجازة بلا راتب (اختياري)<input type="number" min="0" value={v.unpaid} onChange={set("unpaid")} dir="ltr" /></label>
        </div>
        <div className="row">
          <label>رصيد الإجازة (أيام، اختياري)<input type="number" min="0" value={v.leave} onChange={set("leave")} dir="ltr" /></label>
          <label>مبالغ مستحقة أخرى (اختياري)<input type="number" min="0" value={v.owed} onChange={set("owed")} dir="ltr" /></label>
        </div>
      </div>
      {r.error ? <div className="msg err" style={{ marginTop: "1rem", padding: "1rem" }}>{r.error}</div> : (
        <div className="result" id="print-area">
          <span>المكافأة التقديرية</span>
          <b><span className="num">{f(r.g)}</span> {r.cur}</b>
          <small style={{ opacity: .8 }}>مدة الخدمة المحتسبة: {f(r.years)} سنة. {r.note}</small>
          <table className="tbl"><tbody>
            {r.rows.map(([t, a]) => <tr key={t}><td>{t}</td><td className="num">{f(a)}</td></tr>)}
            {r.leavePay > 0 && <tr><td>بدل رصيد الإجازة</td><td className="num">{f(r.leavePay)}</td></tr>}
            {r.owed > 0 && <tr><td>مبالغ أخرى</td><td className="num">{f(r.owed)}</td></tr>}
            <tr><td><b>الإجمالي</b></td><td className="num"><b>{f(r.total)}</b></td></tr>
          </tbody></table>
          <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", marginTop: "1rem" }}>
            <button className="btn sm" onClick={() => window.print()}>طباعة / PDF</button>
            <button className="btn sm ghost" style={{ color: "#fff", borderColor: "#fff" }} onClick={() => { navigator.clipboard?.writeText(summary); setCopied(true); setTimeout(() => setCopied(false), 1800); }}>{copied ? "تم النسخ" : "نسخ الملخص"}</button>
          </div>
        </div>
      )}
      <div className="doc" style={{ marginTop: "1.5rem" }}>
        <h2>قائمة تسوية نهاية الخدمة</h2>
        <ul className="pts">{["المكافأة المحتسبة أعلاه", "بدل الإجازات غير المستخدمة", "الراتب الأخير غير المصروف", "تذكرة العودة إن نصّ العقد", "شهادة الخبرة وإلغاء التأشيرة/الإقامة", "مخالصة مكتوبة قبل التوقيع"].map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="note">حساب استرشادي: الأجر اليومي = الأساسي ÷ 30 (الكويت ÷ 26 في أول 5 سنوات). تختلف النتيجة بحسب العقد والقانون السارِ، وليست نصيحة قانونية. الإمارات: 21 يوماً/سنة لأول 5 سنوات ثم 30، بسقف أجر سنتين. السعودية: 15 ثم 30 مع سُلّم الاستقالة. قطر: 21 يوماً/سنة. البحرين: 15 لأول 3 سنوات ثم 30. عُمان: شهر/سنة منذ 31 يوليو 2023. الكويت: 15 يوماً لأول 5 سنوات ثم شهر، بسقف 18 شهراً.</p>
      </div>
    </div>
  );
}
