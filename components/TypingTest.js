"use client";
import { useEffect, useMemo, useRef, useState, useCallback } from "react";

const POOL = {
  en: {
    easy: ["The team met on Monday to plan the week.", "She sent the report before lunch.", "A good résumé is short and clear.", "He reads the news every morning.", "We open the office at nine.", "The manager asked a simple question.", "Please save the file and close the window."],
    medium: ["Recruiters usually spend only a few seconds scanning a new application.", "Clear achievements, written with numbers, make your experience easier to trust.", "Prepare two or three examples before the interview, then practise saying them aloud.", "A tidy inbox and a regular routine can save hours every single week."],
    hard: ["Cross-functional collaboration, when managed well, reduces delays; when ignored, it multiplies them.", "The quarterly forecast (revised on 14 March) shows a 7.5% rise in operating costs.", "\"Deadlines,\" she said, \"are only useful when everybody agrees what 'done' means.\""],
    expert: ["Notwithstanding the committee's reservations, the 2025–26 budget allocates AED 1,250,000 to infrastructure; however, 18% remains unassigned.", "Authentication (two-factor) isn't optional: it's the baseline — particularly for payroll, HR & finance systems."],
  },
  ar: {
    easy: ["اجتمع الفريق يوم الاثنين لتخطيط الأسبوع.", "أرسلت التقرير قبل موعد الغداء.", "السيرة الذاتية الجيدة قصيرة وواضحة.", "يقرأ الأخبار كل صباح قبل العمل.", "نفتح المكتب في الساعة التاسعة.", "طرح المدير سؤالاً بسيطاً على الجميع."],
    medium: ["يقضي المجنّدون ثوانيَ قليلة فقط في قراءة كل طلب توظيف جديد.", "الإنجازات الواضحة المكتوبة بالأرقام تجعل خبرتك أسهل في التصديق.", "جهّز مثالين أو ثلاثة قبل المقابلة ثم تدرّب على قولها بصوت مسموع.", "الروتين المنظم وصندوق البريد المرتب يوفّران ساعات كل أسبوع."],
    hard: ["التعاون بين الإدارات، إذا أُحسنت إدارته، يقلّل التأخير، وإذا أُهمل ضاعفه.", "تُظهر التوقعات الفصلية ارتفاعاً بنسبة 7.5% في تكاليف التشغيل.", "قالت: «الموعد النهائي لا ينفع إلا إذا اتفق الجميع على معنى الإنجاز»."],
    expert: ["رغم تحفظات اللجنة، خصّصت ميزانية 2025 مبلغ 1,250,000 درهم للبنية التحتية، ويبقى 18% دون توزيع.", "المصادقة الثنائية ليست خياراً؛ إنها الحد الأدنى، خصوصاً لأنظمة الرواتب والموارد البشرية والمالية."],
  },
};
const DURS = [["15 ث", 15], ["30 ث", 30], ["60 ث", 60], ["2 د", 120], ["5 د", 300], ["10 د", 600]];
const LEVELS = [["easy", "سهل"], ["medium", "متوسط"], ["hard", "صعب"], ["expert", "خبير"]];
const CERTS = [["Platinum", 80, 96, "#7B5CD6"], ["Gold", 60, 94, "#C9951A"], ["Silver", 45, 92, "#7A8794"], ["Bronze", 30, 90, "#A8693A"]];

function build(lang, lvl, n) {
  const p = POOL[lang][lvl]; let out = [], len = 0, last = -1;
  while (len < n) { let i; do { i = Math.floor(Math.random() * p.length); } while (p.length > 1 && i === last); last = i; out.push(p[i]); len += p[i].length + 1; }
  return out.join(" ");
}
const grade = (w, a) => (w >= 80 && a >= 96 ? "A+" : w >= 60 && a >= 94 ? "A" : w >= 45 && a >= 90 ? "B" : w >= 30 && a >= 85 ? "C" : "D");

export default function TypingTest() {
  const [lang, setLang] = useState("ar");
  const [lvl, setLvl] = useState("medium");
  const [dur, setDur] = useState(60);
  const [text, setText] = useState("");
  const [typed, setTyped] = useState("");
  const [t0, setT0] = useState(null);
  const [left, setLeft] = useState(60);
  const [done, setDone] = useState(false);
  const [res, setRes] = useState(null);
  const [name, setName] = useState("");
  const inp = useRef(null);
  const samples = useRef([]);
  const mistakes = useRef(0);
  const typedRef = useRef("");
  typedRef.current = typed;

  const reset = useCallback(() => {
    setText(build(lang, lvl, Math.max(400, dur * 9)));
    setTyped(""); setT0(null); setLeft(dur); setDone(false); setRes(null); samples.current = []; mistakes.current = 0;
    setTimeout(() => inp.current?.focus(), 50);
  }, [lang, lvl, dur]);
  useEffect(reset, [reset]);

  const finish = useCallback((tp, elapsed) => {
    let correct = 0; for (let i = 0; i < tp.length; i++) if (tp[i] === text[i]) correct++;
    const mins = Math.max(elapsed, 1) / 60;
    const wpm = Math.round(correct / 5 / mins);
    const acc = tp.length ? Math.round((correct / (correct + mistakes.current)) * 100) : 0;
    const s = samples.current; let cons = 100;
    if (s.length > 2) { const m = s.reduce((a, b) => a + b, 0) / s.length; const sd = Math.sqrt(s.reduce((a, b) => a + (b - m) ** 2, 0) / s.length); cons = m ? Math.max(0, Math.round(100 - (sd / m) * 100)) : 0; }
    const cert = CERTS.find(([, w, a]) => wpm >= w && acc >= a);
    setRes({ wpm, acc, cons, correct, chars: tp.length, mist: mistakes.current, grade: grade(wpm, acc), cert: cert?.[0], color: cert?.[3], id: "", series: [...samples.current] });
    setDone(true);
    fetch("/api/typing", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ wpm, acc, grade: grade(wpm, acc), name: "", level: cert?.[0] || "", lang }) }).then((r) => r.json()).then((j) => setRes((x) => (x ? { ...x, id: j.code } : x))).catch(() => {});
  }, [text, lang]);

  useEffect(() => {
    if (!t0 || done) return;
    const iv = setInterval(() => {
      const el = (Date.now() - t0) / 1000;
      const l = Math.max(0, dur - Math.floor(el));
      setLeft(l);
      samples.current.push(0);
      if (el >= dur) { clearInterval(iv); finish(typedRef.current, dur); }
    }, 1000);
    return () => clearInterval(iv);
  }, [t0, done, dur, finish]);

  // per-second WPM samples for consistency
  useEffect(() => {
    if (!t0 || done) return;
    let lastC = 0;
    const iv = setInterval(() => {
      let c = 0; const tp = typedRef.current; for (let i = 0; i < tp.length; i++) if (tp[i] === text[i]) c++;
      samples.current[samples.current.length - 1] = Math.max(0, (c - lastC) * 12); lastC = c;
    }, 1000);
    return () => clearInterval(iv);
  }, [t0, done, text]);

  function onChange(e) {
    if (done) return;
    const v = e.target.value;
    if (!t0 && v.length) setT0(Date.now());
    if (v.length > typed.length) { const i = v.length - 1; if (v[i] !== text[i]) mistakes.current++; }
    setTyped(v);
    if (v.length >= text.length) finish(v, (Date.now() - (t0 || Date.now())) / 1000);
  }

  const live = useMemo(() => {
    if (!t0) return { wpm: 0, acc: 100 };
    let c = 0; for (let i = 0; i < typed.length; i++) if (typed[i] === text[i]) c++;
    const el = Math.max((Date.now() - t0) / 60000, 1 / 60);
    return { wpm: Math.round(c / 5 / el), acc: typed.length ? Math.round((c / (c + mistakes.current)) * 100) : 100 };
  }, [typed, t0, text, left]);

  function cert() {
    const c = document.createElement("canvas"); c.width = 1400; c.height = 990; const x = c.getContext("2d");
    x.fillStyle = "#fff"; x.fillRect(0, 0, 1400, 990);
    x.strokeStyle = res.color || "#0878B8"; x.lineWidth = 14; x.strokeRect(30, 30, 1340, 930);
    x.textAlign = "center"; x.direction = "rtl"; x.fillStyle = "#0B1117";
    x.font = "bold 64px sans-serif"; x.fillText("شهادة اختبار الطباعة", 700, 200);
    x.font = "34px sans-serif"; x.fillStyle = "#546574"; x.fillText("تُمنح إلى", 700, 300);
    x.fillStyle = "#0B1117"; x.font = "bold 76px sans-serif"; x.fillText(name || "—", 700, 410);
    x.font = "bold 110px sans-serif"; x.fillStyle = res.color || "#0878B8"; x.fillText(`${res.wpm} WPM`, 700, 580);
    x.font = "40px sans-serif"; x.fillStyle = "#0B1117"; x.fillText(`الدقة ${res.acc}% · الثبات ${res.cons}% · التقدير ${res.grade}`, 700, 670);
    if (res.cert) { x.font = "bold 52px sans-serif"; x.fillStyle = res.color; x.fillText(`المستوى: ${res.cert}`, 700, 760); }
    x.font = "26px sans-serif"; x.fillStyle = "#546574"; x.fillText(`رقم الشهادة ${res.id} · ${new Date().toLocaleDateString("en-GB")} · ليست مؤهلاً معتمداً`, 700, 880);
    const a = document.createElement("a"); a.download = `typing-${res.id}.png`; a.href = c.toDataURL("image/png"); a.click();
  }
  const share = (kind) => {
    const msg = `حققتُ ${res.wpm} كلمة في الدقيقة بدقة ${res.acc}% في اختبار الطباعة من مستودع السير الذاتية`;
    const u = encodeURIComponent(location.href);
    const url = kind === "wa" ? `https://wa.me/?text=${encodeURIComponent(msg + " " + location.href)}` : kind === "x" ? `https://twitter.com/intent/tweet?text=${encodeURIComponent(msg)}&url=${u}` : `https://www.linkedin.com/sharing/share-offsite/?url=${u}`;
    window.open(url, "_blank", "noopener");
  };

  return (
    <div className="tt">
      <div className="ttbar">
        <div className="seg">{[["ar", "العربية"], ["en", "English"]].map(([k, l]) => <button key={k} aria-pressed={lang === k} onClick={() => setLang(k)}>{l}</button>)}</div>
        <div className="seg">{LEVELS.map(([k, l]) => <button key={k} aria-pressed={lvl === k} onClick={() => setLvl(k)}>{l}</button>)}</div>
        <div className="seg">{DURS.map(([l, s]) => <button key={s} aria-pressed={dur === s} onClick={() => setDur(s)}>{l}</button>)}</div>
      </div>
      {!done && (
        <>
          <div className="ttstat"><span><b className="num">{left}</b> ث</span><span><b className="num">{live.wpm}</b> WPM</span><span><b className="num">{live.acc}%</b> الدقة</span></div>
          <div className="ttbox" dir={lang === "ar" ? "rtl" : "ltr"} lang={lang} onClick={() => inp.current?.focus()}>
            <div className="ttt">{text.split("").map((ch, i) => <span key={i} className={i < typed.length ? (typed[i] === ch ? "ok" : "bad") : i === typed.length ? "cur" : ""}>{ch}</span>)}</div>
            <textarea ref={inp} value={typed} onChange={onChange} onPaste={(e) => e.preventDefault()} onDrop={(e) => e.preventDefault()} autoComplete="off" autoCorrect="off" autoCapitalize="off" spellCheck={false} aria-label="اكتب النص المعروض" className="tti" />
          </div>
          <p className="note">يبدأ المؤقت عند أول ضغطة مفتاح. اللصق والإكمال التلقائي والتدقيق الإملائي معطّلة.</p>
          <button className="btn ghost sm" onClick={reset}>إعادة</button>
        </>
      )}
      {done && res && (
        <div className="ttres">
          <div className="big"><b className="num">{res.wpm}</b><span>كلمة/دقيقة</span><em>{res.grade}</em></div>
          <div className="facts"><div><b className="num">{res.acc}%</b><span>الدقة</span></div><div><b className="num">{res.cons}%</b><span>الثبات</span></div><div><b className="num">{res.mist}</b><span>أخطاء</span></div><div><b className="num">{res.chars}</b><span>حروف مكتوبة</span></div></div>
          {res.cert ? <p className="ok-msg">حصلت على شهادة {res.cert}</p> : <p className="note">لنيل شهادة برونزية: 30 كلمة/د بدقة 90%. (فضية 45/92، ذهبية 60/94، بلاتينية 80/96)</p>}
          <div className="form" style={{ maxWidth: 520 }}>
            <label>الاسم على الشهادة<input value={name} onChange={(e) => setName(e.target.value)} /></label>
            <div style={{ display: "flex", gap: ".6rem", flexWrap: "wrap" }}>
              <button className="btn clay" onClick={cert}>تنزيل الشهادة (PNG)</button>
              <button className="btn ghost" onClick={() => share("li")}>لينكدإن</button>
              <button className="btn ghost" onClick={() => share("x")}>X</button>
              <button className="btn ghost" onClick={() => share("wa")}>واتساب</button>
              <button className="btn" onClick={reset}>اختبار جديد</button>
            </div>
            <p className="note">رمز التحقق للمجنّد: <b dir="ltr">{res.id || "…"}</b> (يتحقق منه المجنّد في <span dir="ltr">/verify/{res.id}</span>). الشهادة تُرسم على جهازك ولا تُرفع. هذا اختبار تدريبي وليس مؤهلاً معتمداً.</p>
          </div>
        </div>
      )}
      <p className="note" style={{ marginTop: "1rem" }}>الحساب: WPM = الحروف الصحيحة ÷ 5 ÷ الدقائق. الدقة = الصحيح ÷ (الصحيح + الأخطاء). الثبات يقيس تقارب السرعة بين الثواني.</p>
    </div>
  );
}
