"use client";
import { useEffect, useRef, useState } from "react";

const D = { v: "اللفظي", n: "الرقمي", l: "المنطقي", a: "التجريدي" };
const Q = [
  ["v", "العطش للماء كالجوع لـ ...", ["الطعام", "المال", "الهواء", "الوقت"], 0],
  ["v", "مرادف كلمة «يُشيّد» هو:", ["يهدم", "يبني", "يُخفي", "يُغلق"], 1],
  ["v", "عكس كلمة «شحيح» هو:", ["بخيل", "كريم", "حذر", "غاضب"], 1],
  ["v", "الكلمة المختلفة عن البقية:", ["تفاح", "موز", "جزر", "برتقال"], 2],
  ["v", "القلم للكتابة كالمقص لـ ...", ["الورق", "القص", "الخياطة", "اليد"], 1],
  ["v", "الطبيب للمستشفى كالمعلم لـ ...", ["الكتاب", "الطالب", "المدرسة", "الدرس"], 2],
  ["v", "الكلمة المختلفة:", ["سيارة", "دراجة", "قطار", "سرير"], 3],
  ["v", "عكس كلمة «هدوء» هو:", ["سكون", "صخب", "راحة", "صمت"], 1],
  ["n", "انخفض سعر سلعة من 400 إلى 300. نسبة الانخفاض:", ["20%", "25%", "30%", "33%"], 1],
  ["n", "ما قيمة 15% من 240؟", ["32", "34", "36", "40"], 2],
  ["n", "أكمل: 3، 6، 12، 24، ؟", ["30", "36", "48", "60"], 2],
  ["n", "يُنجز 5 عمال عملاً في 12 يوماً. كم يوماً يحتاج 10 عمال بالوتيرة نفسها؟", ["4", "6", "8", "24"], 1],
  ["n", "ناتج 3/4 + 1/8:", ["4/12", "7/8", "1", "5/8"], 1],
  ["n", "متوسط الأعداد 12 و18 و30:", ["18", "20", "22", "60"], 1],
  ["n", "أكمل: 1، 4، 9، 16، ؟", ["20", "24", "25", "36"], 2],
  ["n", "سيارة بسرعة 90 كم/س لمدة ساعتين ونصف. المسافة:", ["180 كم", "200 كم", "225 كم", "250 كم"], 2],
  ["l", "كل أ هو ب، وكل ب هو ج. إذن:", ["كل أ هو ج", "كل ج هو أ", "لا شيء من أ هو ج", "بعض ج ليس ب"], 0],
  ["l", "اليوم الأربعاء. ما اليوم بعد 10 أيام؟", ["الجمعة", "السبت", "الأحد", "الخميس"], 1],
  ["l", "أحمد أطول من سالم، وسالم أطول من خالد. الأقصر:", ["أحمد", "سالم", "خالد", "لا يمكن الحكم"], 2],
  ["l", "كل القطط حيوانات، وبعض الحيوانات سريعة. أي استنتاج صحيح بالضرورة؟", ["كل القطط سريعة", "بعض القطط سريعة", "لا قطة سريعة", "لا يمكن الجزم بأن القطط سريعة"], 3],
  ["l", "أكمل: 1، 3، 6، 10، 15، ؟", ["19", "20", "21", "25"], 2],
  ["l", "المطر يبلّل الأرض، والأرض مبللة. إذن:", ["أمطرت حتماً", "لم تمطر", "لا يلزم أنها أمطرت", "الأرض جافة"], 2],
  ["l", "إذا كان الرمز ABC = 123 فإن CAB =", ["312", "321", "231", "132"], 0],
  ["l", "علي أكبر من عمر، وعمر أكبر من يوسف. من الأوسط عمراً؟", ["علي", "عمر", "يوسف", "لا يمكن الحكم"], 1],
  ["a", "أكمل النمط: ▲ ■ ● ▲ ■ ● ▲ ؟", ["▲", "■", "●", "◆"], 1],
  ["a", "سهم يدور 90° مع عقارب الساعة كل مرة: ↑ → ↓ ← ثم ؟", ["↑", "→", "↓", "←"], 0],
  ["a", "عدد أضلاع الأشكال: مثلث، مربع، خماسي، ثم:", ["سباعي", "سداسي", "ثماني", "مثلث"], 1],
  ["a", "النمط: ◐ ◑ ◐ ◑ ◐ ثم:", ["◐", "◑", "●", "○"], 1],
  ["a", "عدد النقاط يتضاعف: 1، 2، 4، 8، ثم:", ["10", "12", "16", "32"], 2],
  ["a", "ألوان متتابعة: أبيض، أسود، أسود، أبيض، أسود، أسود، أبيض، ثم:", ["أبيض", "أسود", "رمادي", "لا يمكن"], 1],
  ["a", "مستطيل أفقي طوله ضعف عرضه، دُوّر 90°. يصبح:", ["مربعاً", "مستطيلاً عمودياً", "دائرة", "كما هو تماماً"], 1],
  ["a", "مثلثان متطابقان ملتصقان بالقاعدة نفسها (أحدهما مقلوب) يشكلان:", ["مستطيلاً", "معيّناً", "دائرة", "خماسياً"], 1],
];
const ROLES = [["", "بلا ترجيح"], ["analyst", "محلل / مالي"], ["eng", "مهندس / تقني"], ["sales", "مبيعات / علاقات"], ["hr", "موارد بشرية / إدارة"]];
const W = { analyst: { n: 1.5, l: 1.2 }, eng: { l: 1.5, a: 1.5 }, sales: { v: 1.5 }, hr: { v: 1.3, l: 1.2 } };
const TOTAL = 20 * 60;

export default function IqTest() {
  const [stage, setStage] = useState("intro");
  const [i, setI] = useState(0);
  const [ans, setAns] = useState({});
  const [left, setLeft] = useState(TOTAL);
  const [role, setRole] = useState("");
  const times = useRef({}); const since = useRef(0);
  const ansRef = useRef({}); ansRef.current = ans;

  useEffect(() => {
    if (stage !== "run") return;
    const iv = setInterval(() => setLeft((l) => { if (l <= 1) { clearInterval(iv); stage === "run" && setStage("done"); return 0; } return l - 1; }), 1000);
    return () => clearInterval(iv);
  }, [stage]);

  const mark = () => { times.current[i] = (times.current[i] || 0) + (Date.now() - since.current) / 1000; since.current = Date.now(); };
  const go = (n) => { mark(); setI(Math.max(0, Math.min(Q.length - 1, n))); };
  const start = () => { setStage("run"); setI(0); setAns({}); setLeft(TOTAL); times.current = {}; since.current = Date.now(); };
  const finish = () => { mark(); setStage("done"); };

  if (stage === "intro") return (
    <div className="form" style={{ maxWidth: 680 }}>
      <h2>قبل أن تبدأ</h2>
      <ul className="pts">{["32 سؤالاً: 8 لفظية و8 رقمية و8 منطقية و8 تجريدية", "20 دقيقة. مجاني وبلا تسجيل ويمكن إعادته", "النتيجة مؤشر قدرات وليست درجة ذكاء معيارية (IQ)", "اسمك وبريدك (إن كتبتهما) يبقيان في متصفحك ولا يُرسلان"].map((x) => <li key={x}>{x}</li>)}</ul>
      <label>ترجيح اختياري بحسب الدور الوظيفي<select value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
      <button className="btn clay" onClick={start}>ابدأ الاختبار</button>
    </div>
  );

  if (stage === "run") {
    const [, q, opts] = Q[i];
    const mm = String(Math.floor(left / 60)).padStart(2, "0"), ss = String(left % 60).padStart(2, "0");
    return (
      <div className="iq">
        <div className="ttstat"><span>السؤال <b className="num">{i + 1}</b> / {Q.length}</span><span className={left < 120 ? "warn" : ""}><b className="num" dir="ltr">{mm}:{ss}</b></span><span>أُجيب: <b className="num">{Object.keys(ans).length}</b></span></div>
        <div className="bar"><i style={{ width: ((i + 1) / Q.length) * 100 + "%" }} /></div>
        <div className="form" key={i}>
          <span className="eyebrow">{D[Q[i][0]]}</span>
          <h2 style={{ fontSize: "1.3rem", margin: ".4rem 0 1rem" }}>{q}</h2>
          <div className="opts">{opts.map((o, k) => <button key={k} aria-pressed={ans[i] === k} onClick={() => setAns({ ...ans, [i]: k })}>{o}</button>)}</div>
          <div style={{ display: "flex", gap: ".6rem", justifyContent: "space-between", marginTop: "1rem", flexWrap: "wrap" }}>
            <button className="btn ghost sm" disabled={i === 0} onClick={() => go(i - 1)}>السابق</button>
            {i < Q.length - 1 ? <button className="btn sm" onClick={() => go(i + 1)}>التالي</button> : <button className="btn clay sm" onClick={finish}>إنهاء وعرض النتيجة</button>}
          </div>
        </div>
        <div className="dots">{Q.map((_, k) => <button key={k} onClick={() => go(k)} className={(k === i ? "cur " : "") + (ans[k] !== undefined ? "a" : "")} aria-label={`سؤال ${k + 1}`}>{k + 1}</button>)}</div>
      </div>
    );
  }

  // results
  const dom = {}; Object.keys(D).forEach((k) => (dom[k] = { c: 0, t: 0, time: 0 }));
  Q.forEach(([d, , , cor], k) => { dom[d].t++; if (ans[k] === cor) dom[d].c++; dom[d].time += times.current[k] || 0; });
  const correct = Object.values(dom).reduce((a, b) => a + b.c, 0);
  const answered = Object.keys(ans).length;
  const used = TOTAL - left;
  const avg = answered ? used / answered : 0;
  const w = W[role] || {};
  const wsum = Object.keys(D).reduce((a, k) => a + (w[k] || 1) * 8, 0);
  const weighted = Math.round((Object.keys(D).reduce((a, k) => a + (w[k] || 1) * dom[k].c, 0) / wsum) * 100);
  const sorted = Object.keys(D).sort((a, b) => dom[a].c - dom[b].c);
  const pace = avg < 25 ? "سريع" : avg < 45 ? "متوازن" : "متأنٍ";
  return (
    <div id="print-area">
      <div className="result"><span>النتيجة الإجمالية</span><b><span className="num">{correct}</span> / 32</b><small style={{ opacity: .8 }}>الدقة {Math.round((correct / 32) * 100)}% · أُجيب {answered} سؤالاً · الزمن {Math.floor(used / 60)} د {used % 60} ث · الإيقاع: {pace} ({Math.round(avg)} ث لكل سؤال){role && ` · النتيجة المرجّحة للدور: ${weighted}%`}</small></div>
      <div className="facts" style={{ marginTop: "1rem" }}>{Object.keys(D).map((k) => <div key={k}><b className="num">{dom[k].c}/8</b><span>{D[k]}</span></div>)}</div>
      <div className="doc"><h2>مجالات تستحق التطوير</h2><p>الأقل درجة: {D[sorted[0]]}، ثم {D[sorted[1]]}. أعد الاختبار بعد التدرّب لتقيس التقدم، ولا يُعتدّ بنتيجة واحدة في قرار توظيف.</p></div>
      <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}><button className="btn sm" onClick={() => window.print()}>طباعة التقرير</button><button className="btn sm clay" onClick={() => setStage("intro")}>إعادة الاختبار</button></div>
      <p className="note">هذا الاختبار تدريبي ولا يُنتج درجة ذكاء معيارية، وليس تشخيصاً نفسياً.</p>
    </div>
  );
}
