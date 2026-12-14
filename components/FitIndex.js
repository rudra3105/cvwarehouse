"use client";
import { useEffect, useState } from "react";

const VALUES = ["النزاهة", "العمل بروح الفريق", "الجودة", "المبادرة", "احترام العميل", "التعلم المستمر", "المسؤولية"];
const ABIL = ["يمتلك المهارات المطلوبة للدور", "ينجز العمل في موعده", "يتعاون مع الآخرين بفعالية", "يتكيف مع التغيير"];
const PERF = [["+2", 2, "فوق التوقعات"], ["+1", 1, "يلبي التوقعات"], ["0", 0, "يحتاج تحسناً"], ["-1", -1, "أقل من المتوقع"], ["-3", -3, "ضعيف جداً"]];
const BANDS = (s) => (s >= 12 ? ["قائد المؤشر", "#088848"] : s >= 4 ? ["ساعده على النمو", "#0878B8"] : s >= -4 ? ["خطة تحسين الأداء", "#C98A06"] : ["تحسّن جذري مطلوب", "#B3261E"]);
const DIMS = [
  ["الاستعداد للتعلم", ["أتعلم من أخطائي بسرعة", "أطلب الملاحظات وأطبّقها", "أتعلم أدوات جديدة دون تذمر"]],
  ["العمل الجماعي", ["أشارك المعلومات بسخاء", "أحترم اختلاف الآراء", "أتحمل نصيبي من المهام المملة"]],
  ["الاعتمادية", ["ألتزم بالمواعيد المتفق عليها", "أنبّه مبكراً عند التأخر", "أُكمل ما بدأت"]],
  ["التواصل", ["أكتب رسائل واضحة ومباشرة", "أستمع قبل أن أرد", "أشرح الأفكار المعقدة ببساطة"]],
  ["حل المشكلات", ["أحلل السبب قبل اتخاذ إجراء", "أقترح حلولاً لا مشاكل فقط", "أحافظ على هدوئي تحت الضغط"]],
  ["التوافق مع القيم", ["أتصرف بنزاهة حين لا يراقبني أحد", "أضع مصلحة العميل أولاً", "أعترف بالخطأ بسرعة"]],
  ["الدافعية", ["أعمل بحماس على أهداف طويلة", "أبادر دون أن يُطلب مني", "أتجاوز العقبات بدل الاستسلام"]],
];
const LABEL = ["غير موافق بشدة", "غير موافق", "محايد", "موافق", "موافق بشدة"];
const key = "fit-v1";

function EmployeeScorer() {
  const [rows, setRows] = useState([]);
  const blank = () => ({ id: Date.now(), name: "", vals: Array(VALUES.length).fill(0), abil: Array(ABIL.length).fill(1), perf: 1, again: 1, fight: 1 });
  const [cur, setCur] = useState(blank());
  useEffect(() => { try { setRows(JSON.parse(localStorage.getItem(key) || "[]")); } catch {} }, []);
  const save = (r) => { setRows(r); try { localStorage.setItem(key, JSON.stringify(r)); } catch {} };
  const total = (e) => e.vals.reduce((a, b) => a + b, 0) + e.abil.reduce((a, b) => a + b, 0) + e.perf + e.again + e.fight;
  const csv = () => {
    const head = ["الاسم", "الدرجة", "الفئة"]; const lines = rows.map((e) => [e.name, total(e), BANDS(total(e))[0]].map((x) => `"${String(x).replace(/"/g, '""')}"`).join(","));
    const blob = new Blob(["﻿" + [head.join(","), ...lines].join("\n")], { type: "text/csv" });
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = "fit-index.csv"; a.click();
  };
  const imp = (file) => {
    const rd = new FileReader();
    rd.onload = () => {
      const out = rd.result.split(/\r?\n/).slice(1).map((l) => l.split(",")[0]?.replace(/^"|"$/g, "").trim()).filter(Boolean).map((name, i) => ({ ...blank(), id: Date.now() + i, name }));
      save([...rows, ...out]);
    };
    rd.readAsText(file);
  };
  const tri = (v, set, i) => (
    <div className="seg3">{[[-1, "لا"], [0, "ربما"], [1, "نعم"]].map(([n, l]) => <button key={n} aria-pressed={v === n} onClick={() => set(i, n)} type="button">{l}</button>)}</div>
  );
  const upd = (k, i, n) => setCur((c) => ({ ...c, [k]: c[k].map((x, j) => (j === i ? n : x)) }));
  const t = total(cur), [band, color] = BANDS(t);
  return (
    <div>
      <div className="form">
        <label>اسم الموظف<input value={cur.name} onChange={(e) => setCur({ ...cur, name: e.target.value })} /></label>
        <h3>1) التوافق مع قيم الشركة</h3>
        {VALUES.map((v, i) => <div className="trow" key={v}><span>{v}</span>{tri(cur.vals[i], (k, n) => upd("vals", k, n), i)}</div>)}
        <h3>2) القدرة على العمل</h3>
        {ABIL.map((v, i) => <div className="trow" key={v}><span>{v}</span><div className="seg3">{[[-1, "لا"], [1, "نعم"]].map(([n, l]) => <button key={n} aria-pressed={cur.abil[i] === n} type="button" onClick={() => upd("abil", i, n)}>{l}</button>)}</div></div>)}
        <h3>3) الأداء</h3>
        <div className="seg3 wrap-seg">{PERF.map(([l, n, d]) => <button key={n} type="button" aria-pressed={cur.perf === n} onClick={() => setCur({ ...cur, perf: n })}>{d}</button>)}</div>
        <div className="trow"><span>هل ستوظّفه مجدداً؟</span><div className="seg3">{[[0, "لا"], [2, "نعم"]].map(([n, l]) => <button key={n} type="button" aria-pressed={cur.again === n} onClick={() => setCur({ ...cur, again: n })}>{l}</button>)}</div></div>
        <div className="trow"><span>هل ستقاتل للاحتفاظ به؟</span><div className="seg3">{[[0, "لا"], [2, "نعم"]].map(([n, l]) => <button key={n} type="button" aria-pressed={cur.fight === n} onClick={() => setCur({ ...cur, fight: n })}>{l}</button>)}</div></div>
        <div className="result" style={{ marginTop: 0 }}><span>الدرجة (من −18 إلى +17)</span><b style={{ color }}><span className="num">{t > 0 ? "+" : ""}{t}</span></b><small>{band}</small></div>
        <button className="btn clay" disabled={!cur.name.trim()} onClick={() => { save([...rows, cur]); setCur(blank()); }}>أضف إلى اللوحة</button>
      </div>
      <h3 style={{ marginTop: "1.5rem" }}>لوحة الفريق ({rows.length})</h3>
      <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap", margin: ".6rem 0" }}>
        <button className="btn sm" disabled={!rows.length} onClick={csv}>تصدير CSV</button>
        <label className="btn sm ghost" style={{ cursor: "pointer" }}>استيراد أسماء (CSV)<input type="file" accept=".csv" hidden onChange={(e) => e.target.files[0] && imp(e.target.files[0])} /></label>
        <button className="btn sm ghost" disabled={!rows.length} onClick={() => save([])}>مسح</button>
      </div>
      {rows.length > 0 && <table className="tbl full"><thead><tr><th>الموظف</th><th>الدرجة</th><th>الفئة</th></tr></thead><tbody>{rows.map((e) => { const s = total(e); return <tr key={e.id}><td>{e.name}</td><td className="num">{s}</td><td style={{ color: BANDS(s)[1], fontWeight: 700 }}>{BANDS(s)[0]}</td></tr>; })}</tbody></table>}
      <p className="note">تُحفظ البيانات في متصفحك فقط ولا تُرسل لأي خادم. حدود الفئات (12 / 4 / −4) تقديرية من هذا الموقع.</p>
    </div>
  );
}

function CandidateScreen() {
  const [a, setA] = useState({});
  const all = DIMS.flatMap(([, s]) => s);
  const n = Object.keys(a).length, sum = Object.values(a).reduce((x, y) => x + y, 0);
  const pct = Math.round((sum / (all.length * 5)) * 100);
  const done = n === all.length;
  return (
    <div>
      <p className="note">24 عبارة في 7 أبعاد، يجيب عنها المرشح (1 = غير موافق بشدة، 5 = موافق بشدة).</p>
      {DIMS.map(([d, s]) => (
        <fieldset className="area" key={d}><legend>{d}</legend>
          {s.map((t) => (
            <div className="trow" key={t}><span>{t}</span>
              <div className="seg3 five">{[1, 2, 3, 4, 5].map((k) => <button key={k} type="button" title={LABEL[k - 1]} aria-pressed={a[t] === k} onClick={() => setA({ ...a, [t]: k })}>{k}</button>)}</div></div>
          ))}
        </fieldset>
      ))}
      <div className="result"><span>درجة التوافق ({n}/{all.length} مجابة)</span><b><span className="num">{pct}</span> / 100</b>
        <div className="facts" style={{ marginTop: ".6rem" }}>{DIMS.map(([d, s]) => { const v = s.reduce((x, t) => x + (a[t] || 0), 0); return <div key={d}><b className="num" style={{ fontSize: "1.1rem" }}>{Math.round((v / (s.length * 5)) * 100)}</b><span>{d}</span></div>; })}</div>
        {!done && <small style={{ opacity: .8 }}>أجب عن كل العبارات لنتيجة نهائية.</small>}</div>
      <button className="btn sm" onClick={() => window.print()}>طباعة التقرير</button>
    </div>
  );
}

export default function FitIndex() {
  const [tab, setTab] = useState("emp");
  return (
    <div>
      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={tab === "emp"} onClick={() => setTab("emp")}>تقييم موظف حالي</button>
        <button role="tab" aria-selected={tab === "cand"} onClick={() => setTab("cand")}>فرز مرشح (24 عبارة)</button>
      </div>
      {tab === "emp" ? <EmployeeScorer /> : <CandidateScreen />}
    </div>
  );
}
