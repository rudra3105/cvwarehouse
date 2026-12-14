"use client";
import { useMemo, useState } from "react";
import { pillars } from "@/lib/health";

const bandOf = (s) => (s >= 80 ? ["صحية", "#088848"] : s >= 60 ? ["تحتاج انتباهاً", "#C98A06"] : s >= 40 ? ["معرّضة للخطر", "#D2642A"] : ["حرجة", "#B3261E"]);
const riskOf = (n) => (n <= 1 ? 1 : n === 2 ? 2 : 3); // 1=low 2=medium 3=critical
const RL = { 1: "منخفض", 2: "متوسط", 3: "حرج" };

export function score(checks) {
  let totalW = 0, totalS = 0, crit = 0; const ps = [], areas = [];
  pillars.forEach((p, pi) => {
    let w = 0, s = 0;
    p.areas.forEach(([name, sy], ai) => {
      const n = (checks[`${pi}-${ai}`] || []).filter(Boolean).length;
      const r = riskOf(n), as = 100 - (n / sy.length) * 100;
      if (r === 3) crit++;
      areas.push({ name, n, r, as, pillar: p.n });
      w += r; s += as * r;
    });
    const sc = s / w; ps.push({ n: p.n, sc, cnt: p.areas.length }); totalW += w; totalS += sc * p.areas.length;
  });
  const cnt = ps.reduce((a, b) => a + b.cnt, 0);
  const avg = totalS / cnt, weakest = Math.min(...ps.map((x) => x.sc));
  let overall = 0.55 * avg + 0.45 * weakest;
  if (crit) overall = Math.min(overall, Math.max(30, 90 - 12 * crit));
  return { overall: Math.round(overall), ps, areas, crit };
}

export default function HealthCheck() {
  const [step, setStep] = useState(-1);
  const [checks, setChecks] = useState({});
  const [meta, setMeta] = useState({ company: "", email: "", size: "11-50", urgency: "medium" });
  const [sent, setSent] = useState("");
  const toggle = (key, k) => setChecks((c) => { const a = [...(c[key] || [])]; a[k] = !a[k]; return { ...c, [key]: a }; });
  const r = useMemo(() => score(checks), [checks]);

  if (step === -1) return (
    <div className="form" style={{ maxWidth: 680 }}>
      <h2>ابدأ الفحص</h2>
      <p className="note">17 مجالاً في 5 ركائز. ضع علامة على الأعراض الموجودة فعلاً في منظمتك. يستغرق نحو 10 دقائق.</p>
      <label>اسم الشركة<input value={meta.company} onChange={(e) => setMeta({ ...meta, company: e.target.value })} /></label>
      <div className="row">
        <label>البريد الإلكتروني<input type="email" dir="ltr" value={meta.email} onChange={(e) => setMeta({ ...meta, email: e.target.value })} /></label>
        <label>عدد الموظفين<select value={meta.size} onChange={(e) => setMeta({ ...meta, size: e.target.value })}>{["1-10", "11-50", "51-200", "200+"].map((x) => <option key={x}>{x}</option>)}</select></label>
      </div>
      <label>درجة الاستعجال<select value={meta.urgency} onChange={(e) => setMeta({ ...meta, urgency: e.target.value })}><option value="low">منخفضة</option><option value="medium">متوسطة</option><option value="high">عالية</option></select></label>
      <button className="btn clay" onClick={() => setStep(0)}>ابدأ</button>
    </div>
  );

  if (step < pillars.length) {
    const p = pillars[step];
    return (
      <div>
        <div className="ttstat"><span>الركيزة <b className="num">{step + 1}</b> / {pillars.length}</span><span>{p.n}</span></div>
        <div className="bar"><i style={{ width: ((step + 1) / pillars.length) * 100 + "%" }} /></div>
        {p.areas.map(([name, sy], ai) => {
          const key = `${step}-${ai}`; const n = (checks[key] || []).filter(Boolean).length;
          return (
            <fieldset className="area" key={key}>
              <legend>{name} <em className={"rk r" + riskOf(n)}>خطر {RL[riskOf(n)]}</em></legend>
              {sy.map((t, k) => <label key={t} className="chk"><input type="checkbox" checked={!!(checks[key] || [])[k]} onChange={() => toggle(key, k)} /><span>{t}</span></label>)}
            </fieldset>
          );
        })}
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: "1rem" }}>
          <button className="btn ghost sm" onClick={() => setStep(step - 1)}>السابق</button>
          <button className="btn sm" onClick={() => setStep(step + 1)}>{step === pillars.length - 1 ? "عرض التقرير" : "التالي"}</button>
        </div>
      </div>
    );
  }

  const [band, color] = bandOf(r.overall);
  const strengths = r.areas.filter((a) => a.n === 0), attention = [...r.areas].filter((a) => a.n > 0).sort((a, b) => b.r - a.r || a.as - b.as);
  async function send() {
    setSent("…");
    try {
      const res = await fetch("/api/lead", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ kind: "health-check", name: meta.company || "—", email: meta.email, org: meta.company, size: meta.size, score: String(r.overall), message: `الدرجة ${r.overall} (${band}). استعجال: ${meta.urgency}. مجالات حرجة: ${attention.filter((a) => a.r === 3).map((a) => a.name).join("، ")}` }) });
      const j = await res.json(); if (!res.ok) throw new Error(j.error);
      setSent("تم الإرسال، سنتواصل معك.");
    } catch (e) { setSent(e.message || "تعذّر الإرسال"); }
  }
  return (
    <div id="print-area">
      <div className="result" style={{ borderTop: `6px solid ${color}` }}><span>صحة المنظمة {meta.company && `— ${meta.company}`}</span><b style={{ color }}><span className="num">{r.overall}</span> / 100</b><small style={{ opacity: .85 }}>{band}{r.crit ? ` · ${r.crit} مجال حرج` : ""}</small></div>
      <div className="doc"><h2>الركائز</h2>{r.ps.map((p) => <div className="meter" key={p.n}><span>{p.n}</span><i><u style={{ width: p.sc + "%", background: bandOf(p.sc)[1] }} /></i><b className="num">{Math.round(p.sc)}</b></div>)}</div>
      <div className="doc"><h2>نقاط القوة</h2>{strengths.length ? <ul className="pts">{strengths.map((a) => <li key={a.name}>{a.name}</li>)}</ul> : <p>لا مجال خالٍ تماماً من الأعراض.</p>}</div>
      <div className="doc"><h2>مجالات تحتاج انتباهاً</h2>{attention.length ? <ul className="pts">{attention.slice(0, 8).map((a) => <li key={a.name}><b>{a.name}</b> — خطر {RL[a.r]} ({a.n} من 4 أعراض)</li>)}</ul> : <p>لا شيء.</p>}</div>
      <div className="doc"><h2>الأولويات والمتابعة</h2><p>ابدأ بالمجالات الحرجة: عيّن مسؤولاً لكل منها وحدد موعداً للمعالجة خلال 30 يوماً. تكلفة التأجيل ترتفع مع الاستقالات والمخالفات وضياع الوقت. أعد الفحص كل ربع سنة لتتبع التقدم.</p></div>
      <div className="doc"><h2>بعد التقرير</h2><p>حقيبة أدوات للموارد البشرية: 500 درهم · خدمة كاملة: 5,000 درهم · قوالب مجانية: دليل الموظف، قائمة امتثال من 90 نقطة، نماذج تقييم الأداء.</p></div>
      <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
        <button className="btn sm" onClick={() => window.print()}>طباعة التقرير</button>
        <button className="btn sm clay" disabled={!meta.email} onClick={send}>أرسل النتيجة لفريقنا</button>
        <button className="btn sm ghost" onClick={() => setStep(0)}>تعديل الإجابات</button>
      </div>
      {sent && <p className="note">{sent}</p>}
      <p className="note">أداة استرشادية للتقدير الأولي، وليست تدقيقاً قانونياً. المعادلة: 55% من المتوسط المرجّح + 45% من أضعف ركيزة، مع سقف يخفض الدرجة 12 نقطة لكل مجال حرج.</p>
    </div>
  );
}
