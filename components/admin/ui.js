import Link from "next/link";
const P = {
  home: "M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z",
  briefcase: ["M2 8a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z", "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2", "M2 13h20"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M22 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  globe: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M2 12h20", "M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"],
  sliders: ["M4 21v-7", "M4 10V3", "M12 21v-9", "M12 8V3", "M20 21v-5", "M20 12V3", "M1 14h6", "M9 8h6", "M17 16h6"],
  card: ["M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", "M2 10h20"],
  box: ["M21 8 12 3 3 8v8l9 5 9-5z", "M3 8l9 5 9-5", "M12 13v8"],
  chart: ["M3 3v18h18", "M7 15v3", "M12 9v9", "M17 5v13"],
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  mail: ["M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z", "m22 7-10 6L2 7"],
  external: ["M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6", "M15 3h6v6", "M10 14 21 3"],
  chev: "m6 9 6 6 6-6", menu: "M3 6h18M3 12h18M3 18h18",
  plus: "M12 5v14M5 12h14", trash: ["M3 6h18", "M8 6V4h8v2", "M19 6l-1 14H6L5 6"], edit: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"],
  check: "M20 6 9 17l-5-5", x: "M18 6 6 18M6 6l12 12", eye: ["M1 12s4-8 11-8 11 8 11 8-4 8-11 8S1 12 1 12z", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"],
  logout: ["M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4", "M16 17l5-5-5-5", "M21 12H9"], key: ["M21 2l-2 2m-7.6 7.6a5.5 5.5 0 1 1-7.8 7.8 5.5 5.5 0 0 1 7.8-7.8zm0 0L15.5 7.5m0 0 3 3L22 7l-3-3m-3.5 3.5L19 4"],
  file: ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z", "M14 2v6h6"], search: ["M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "m21 21-4.3-4.3"],
  clip: "M21.4 11.1 12.2 20.3a6 6 0 0 1-8.5-8.5l9.2-9.2a4 4 0 0 1 5.7 5.7l-9.2 9.2a2 2 0 0 1-2.8-2.8l8.5-8.5",
  up: "M12 19V5M5 12l7-7 7 7", down: "M12 5v14M19 12l-7 7-7-7", copy: ["M9 9h11v11H9z", "M5 15V5h10"], home2: "M3 12 12 3l9 9",
  star: "M12 2l3 7 7 .6-5.4 4.7 1.7 7.2L12 17.8 5.7 21.500l1.700-7.200L2 9.600 9 9z", dollar: ["M12 1v22", "M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"],
};
export function Icon({ n, s = 18, c = "currentColor", w = 1.8, className, style }) {
  const d = P[n] || P.file; const arr = Array.isArray(d) ? d : [d];
  return <svg className={className} style={style} width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{arr.map((x, i) => <path key={i} d={x} />)}</svg>;
}
export function PageHead({ title, sub, children }) { return <div className="ax-ph"><div><h1>{title}</h1>{sub && <p>{sub}</p>}</div><div className="row-a">{children}</div></div>; }
export function Card({ title, sub, actions, children, flush, id }) {
  return <section className="ax-card" id={id}>{(title || actions) && <header><div><h2>{title}</h2>{sub && <small>{sub}</small>}</div><div className="row-a">{actions}</div></header>}{flush ? children : <div className="bd">{children}</div>}</section>;
}
export const Badge = ({ t = "", c = "" }) => <span className={"bg " + c}>{t}</span>;
export const statusColor = (s) => ({ live: "g", published: "g", approved: "g", paid: "g", delivered: "g", active: "g", sent: "g", pending: "y", draft: "y", in_progress: "b", new: "b", rejected: "r", failed: "r", refunded: "r", expired: "r" }[s] || "");
export const Status = ({ s }) => <Badge t={s} c={statusColor(s)} />;
export function Empty({ title = "Nothing here yet", sub }) { return <div className="empty"><b>{title}</b>{sub}</div>; }
export function Stat({ n, label, note, tone = "c1", href, icon }) {
  const body = <><Icon n={icon || "chart"} className="bg" s={110} w={1.2} /><b>{n}</b><span>{label}</span>{note && <em>{note}</em>}</>;
  return href ? <Link href={href} className={"ax-stat " + tone}>{body}</Link> : <div className={"ax-stat " + tone}>{body}</div>;
}
export const fmtDate = (d, t = false) => d ? new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", year: "numeric", ...(t ? { hour: "2-digit", minute: "2-digit" } : {}) }) : "—";
export const ago = (d) => { if (!d) return "—"; const s = (Date.now() - new Date(d)) / 1000; if (s < 90) return "just now"; if (s < 3600) return Math.round(s / 60) + " min ago"; if (s < 86400) return Math.round(s / 3600) + " h ago"; if (s < 86400 * 30) return Math.round(s / 86400) + " d ago"; return fmtDate(d); };
export const money = (n, c = "AED") => `${Number(n || 0).toLocaleString("en-US", { maximumFractionDigits: 0 })} ${c}`;

// Multi-series line/area chart as plain SVG (server-rendered).
export function LineChart({ labels, series, h = 260 }) {
  const W = 760, H = h, L = 40, R = 14, T = 12, B = 28;
  const max = Math.max(1, ...series.flatMap((s) => s.data)); const top = Math.ceil(max / 4 / Math.pow(10, Math.max(0, String(Math.ceil(max)).length - 2))) * 4 * Math.pow(10, Math.max(0, String(Math.ceil(max)).length - 2)) || 4;
  const x = (i) => L + (labels.length < 2 ? 0 : (i * (W - L - R)) / (labels.length - 1)), y = (v) => T + (1 - v / top) * (H - T - B);
  return (<>
    <svg className="ax-chart" viewBox={`0 0 ${W} ${H}`} role="img" aria-label="Chart">
      {[0, 1, 2, 3, 4].map((i) => { const v = (top / 4) * i; return <g key={i}><line x1={L} x2={W - R} y1={y(v)} y2={y(v)} stroke="#E8EEF4" /><text x={L - 8} y={y(v) + 4} textAnchor="end" fontSize="11" fill="#94A3B8">{Math.round(v)}</text></g>; })}
      {labels.map((l, i) => <text key={i} x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#94A3B8">{l}</text>)}
      {series.map((s, k) => { const pts = s.data.map((v, i) => `${x(i)},${y(v)}`).join(" "); return <g key={k}><polygon points={`${x(0)},${y(0)} ${pts} ${x(s.data.length - 1)},${y(0)}`} fill={s.color} opacity=".08" /><polyline points={pts} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round" />{s.data.map((v, i) => <circle key={i} cx={x(i)} cy={y(v)} r="3.2" fill="#fff" stroke={s.color} strokeWidth="2"><title>{`${s.name} · ${labels[i]}: ${v}`}</title></circle>)}</g>; })}
    </svg>
    <div className="ax-leg">{series.map((s) => <span key={s.name}><i style={{ background: s.color }} />{s.name}</span>)}</div>
  </>);
}
export function Bars({ rows, unit = "" }) { const m = Math.max(1, ...rows.map((r) => Number(r[1]))); return <div className="ax-bars">{rows.length ? rows.map(([l, v]) => <div key={l}><span style={{ textAlign: "left", color: "#334155" }} title={l}>{String(l).slice(0, 22)}</span><em style={{ width: Math.max(3, (Number(v) / m) * 100) + "%" }} /><span>{v}{unit}</span></div>) : <p style={{ color: "#64748B" }}>No data yet.</p>}</div>; }
