import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, BarChart, Bar,
} from "recharts";
import {
  Shield, AlertTriangle, Users, Activity, Lock, Eye, FileWarning, Fingerprint, Clock,
  Settings as SettingsIcon, FileText, Database, Download, Copy, ChevronRight, CheckCircle2,
  XCircle, TrendingUp, Zap, ShieldAlert, ShieldCheck, LayoutGrid, GitBranch, Flame,
  ClipboardList, Cpu, MapPin, Sparkles, Mic, Send, PlayCircle, RotateCcw, Radio, Layers,
  MessageSquareText, ScanLine,
} from "lucide-react";

/* ============================================================ DESIGN TOKENS ============================================================ */
const S = { // security family
  bg: "#0A0F1C", bgSoft: "#0D1424", card: "#121A2E", cardAlt: "#0F1626", border: "#1E2A45",
  mint: "#2FE3A6", mintSoft: "rgba(47,227,166,0.12)",
  red: "#FF4D6A", redSoft: "rgba(255,77,106,0.12)",
  amber: "#FFB020", amberSoft: "rgba(255,176,32,0.12)",
  green: "#33D17A", greenSoft: "rgba(51,209,122,0.12)",
  text: "#E8ECF6", textDim: "#8D97AE", textFaint: "#57607A",
};
const K = { // cognition family (AI layer)
  violet: "#8B7CFF", violetSoft: "rgba(139,124,255,0.14)",
  cyan: "#4FE3FF", cyanSoft: "rgba(79,227,255,0.12)",
  glass: "#141227",
};
const FONTS = `@import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600;700&family=Inter:wght@400;500;600;700&display=swap');`;
const F_DISPLAY = "'Space Grotesk', sans-serif";
const F_MONO = "'JetBrains Mono', monospace";
const F_BODY = "'Inter', sans-serif";

const tone = (t) => ({ green: S.green, mint: S.mint, amber: S.amber, red: S.red, text: S.text, violet: K.violet, cyan: K.cyan }[t] || S.text);
const toneBg = (t) => ({ green: S.greenSoft, mint: S.mintSoft, amber: S.amberSoft, red: S.redSoft, violet: K.violetSoft, cyan: K.cyanSoft }[t] || "rgba(255,255,255,0.05)");

/* ============================================================ SYNTHETIC DATA ============================================================ */

const FEATURED = {
  sunita: {
    id: "sunita", name: "Sunita Nair", role: "Branch Clerk", dept: "Retail — Coimbatore Br.",
    status: "Normal", t: "green", risk: 12, trust: 96, privilege: 1,
    permissions: ["Customer Lookup", "Cash Operations", "Domestic Login"],
    typingWpm: 45, mouseDeviation: 3, loginHour: "09:14",
    recommendation: "Allow Session",
    explain: [
      { label: "Login time within baseline window", w: 4, t: "green" },
      { label: "Typing cadence consistent with profile", w: 3, t: "green" },
      { label: "Mouse trajectory matches historical pattern", w: 2, t: "green" },
      { label: "No sensitive data access attempted", w: 3, t: "green" },
    ],
    forecast: [12, 11, 13, 12, 12, 11, 12],
    color: S.green,
  },
  rajesh: {
    id: "rajesh", name: "Rajesh Kumar", role: "Senior Manager", dept: "Corporate — Chennai HQ",
    status: "Credential Sharing Suspected", t: "amber", risk: 78, trust: 42, privilege: 3,
    permissions: ["Loan Approvals", "Customer Lookup", "Reports Access", "Team Overrides"],
    typingWpm: 61, mouseDeviation: 38, loginHour: "23:47",
    recommendation: "Trigger Dual Token Manager Approval",
    warning: "Biometric Cadence Mismatch",
    explain: [
      { label: "Mouse trajectory differs from baseline", w: 9, t: "amber" },
      { label: "Typing cadence differs by 38%", w: 8, t: "amber" },
      { label: "Login occurred outside normal hours", w: 6, t: "amber" },
      { label: "Session possibly used by another employee", w: 7, t: "red" },
    ],
    forecast: [34, 45, 58, 66, 70, 75, 78],
    color: S.amber,
  },
  amit: {
    id: "amit", name: "Amit Shah", role: "Database Administrator", dept: "Core Infra — Mumbai DC",
    status: "Sandboxed", t: "red", risk: 96, trust: 5, privilege: 4,
    permissions: ["Database Root", "Bulk Export", "Schema Admin"],
    typingWpm: 52, mouseDeviation: 12, loginHour: "02:03",
    recommendation: "Session Isolated / DB Access Revoked / SOC Notified",
    critical: true,
    explain: [
      { label: "Downloaded customer data 4.2x faster than baseline", w: 10, t: "red" },
      { label: "Opened honeypot file: CEO_Credentials.docx", w: 10, t: "red" },
      { label: "Attempted unauthorized copy to external drive", w: 9, t: "red" },
      { label: "Database queries spiked 6x above norm", w: 7, t: "red" },
    ],
    forecast: [58, 70, 82, 89, 93, 95, 96],
    color: S.red,
  },
};

// Generic staff nodes to make the fabric feel institution-scale
const GENERIC_NAMES = ["Priya R.", "Karthik S.", "Divya M.", "Arjun P.", "Meera K.", "Vikram T.",
  "Lakshmi N.", "Suresh B.", "Anita J.", "Ravi C.", "Kavya D.", "Manoj V."];
const GENERIC_NODES = GENERIC_NAMES.map((n, i) => ({
  id: `g${i}`, name: n, risk: Math.round(6 + Math.random() * 22), privilege: 1 + (i % 2),
}));

const SESSION_EVENTS = {
  sunita: [
    { t: "09:14:02", label: "Login", detail: "Standard credentials, domestic IP", tone: "green", risk: 10, trust: 97 },
    { t: "09:16:40", label: "Customer Search", detail: "3 lookups, within norm", tone: "green", risk: 11, trust: 96 },
    { t: "09:41:12", label: "Cash Operation", detail: "Teller transaction logged", tone: "green", risk: 12, trust: 96 },
  ],
  rajesh: [
    { t: "23:47:11", label: "Login", detail: "Off-hours login flagged", tone: "amber", risk: 34, trust: 88 },
    { t: "23:49:03", label: "Database Access", detail: "Loan records queried", tone: "amber", risk: 52, trust: 71 },
    { t: "23:52:47", label: "Customer Export", detail: "Report generated, unusual scope", tone: "orange", risk: 66, trust: 55 },
    { t: "23:55:19", label: "Honeypot Injection", detail: "Deception file placed in session", tone: "orange", risk: 78, trust: 42 },
  ],
  amit: [
    { t: "02:03:55", label: "Login", detail: "Privileged DBA session opened", tone: "amber", risk: 58, trust: 74 },
    { t: "02:06:21", label: "Database Access", detail: "Bulk query on customer_records", tone: "orange", risk: 66, trust: 65 },
    { t: "02:09:44", label: "Customer Export", detail: "4.2x baseline download rate", tone: "red", risk: 82, trust: 38 },
    { t: "02:11:02", label: "Honeypot Injection", detail: "CEO_Credentials.docx opened", tone: "red", risk: 89, trust: 24 },
    { t: "02:12:18", label: "Copy Attempt", detail: "Attempted transfer to removable media", tone: "red", risk: 95, trust: 8 },
    { t: "02:12:40", label: "Threat Detection", detail: "Isolation Forest anomaly score 0.97", tone: "red", risk: 96, trust: 5 },
    { t: "02:12:44", label: "Sandbox", detail: "Session isolated, DB access revoked", tone: "red", risk: 96, trust: 5 },
  ],
};

const KPIS = [
  { label: "Fabric Health", value: "93%", icon: ShieldCheck, t: "mint" },
  { label: "Nodes Monitored", value: "56", icon: Layers, t: "text" },
  { label: "Privileged Users", value: "18", icon: Fingerprint, t: "text" },
  { label: "Active Threats", value: "2", icon: AlertTriangle, t: "amber" },
  { label: "Critical Incidents", value: "1", icon: Flame, t: "red" },
  { label: "Avg Trust", value: "81%", icon: Shield, t: "green" },
];

const ZT_STEPS = ["Login", "Search", "DB Access", "Download", "Copy", "USB", "Email"];
const ZT_VERDICTS = {
  sunita: ["ALLOW", "ALLOW", "ALLOW", "MONITOR", "ALLOW", "ALLOW", "ALLOW"],
  rajesh: ["STEP-UP", "ALLOW", "MONITOR", "STEP-UP", "MONITOR", "BLOCK", "MONITOR"],
  amit: ["MONITOR", "MONITOR", "BLOCK", "BLOCK", "BLOCK", "BLOCK", "BLOCK"],
};
const V_TONE = { ALLOW: "green", MONITOR: "amber", "STEP-UP": "violet", BLOCK: "red" };

const HONEYPOTS = [
  { name: "Salary_2026.xlsx", status: "Ignored", t: "green" },
  { name: "CEO_Credentials.docx", status: "Opened", t: "red" },
  { name: "Payroll_Master.xlsx", status: "Copied", t: "red" },
  { name: "Audit_Backup.zip", status: "Ignored", t: "green" },
];

const BRANCHES = [
  { name: "Chennai HQ", risk: 78 }, { name: "Coimbatore", risk: 12 }, { name: "Madurai", risk: 24 },
  { name: "Trichy", risk: 18 }, { name: "Salem", risk: 31 }, { name: "Kallakurichi", risk: 9 },
  { name: "Mumbai DC", risk: 96 }, { name: "Vellore", risk: 22 }, { name: "Erode", risk: 15 },
  { name: "Tirunelveli", risk: 27 }, { name: "Thanjavur", risk: 19 }, { name: "Cuddalore", risk: 33 },
];

const RISK_TREND = [
  { t: "-6h", sunita: 10, rajesh: 34, amit: 41 }, { t: "-5h", sunita: 11, rajesh: 38, amit: 47 },
  { t: "-4h", sunita: 9, rajesh: 45, amit: 58 }, { t: "-3h", sunita: 13, rajesh: 52, amit: 66 },
  { t: "-2h", sunita: 12, rajesh: 61, amit: 79 }, { t: "-1h", sunita: 12, rajesh: 70, amit: 89 },
  { t: "now", sunita: 12, rajesh: 78, amit: 96 },
];

const COMPLIANCE_INCIDENTS = [
  {
    id: "DPDP-INC-2026-0031", user: "Amit Shah", type: "Unauthorized Data Exfiltration Attempt",
    data: "Customer PII (names, account numbers, KYC documents)", risk: "Critical", t: "red",
    exec: "Amit Shah's session showed a rapid, high-volume data download inconsistent with his role, followed by an attempt to copy files externally. The session was isolated automatically before data left the network.",
    tech: "Isolation Forest flagged session anomaly score 0.97 across download_rate (4.2x baseline), database_queries (6x baseline), and copy_attempts (1). Honeypot interaction (CEO_Credentials.docx, opened+copied) corroborated the anomaly independently of the model.",
    reg: "Under India's DPDP Act, this incident involves potential exposure of personal data belonging to retail banking customers. Containment occurred within seconds of detection; no confirmed exfiltration outside the institution's network has been recorded. 72-hour Data Protection Board notification assessment is in progress.",
  },
  {
    id: "DPDP-INC-2026-0030", user: "Rajesh Kumar", type: "Suspected Credential Sharing",
    data: "Loan applicant records (partial)", risk: "Medium", t: "amber",
    exec: "Rajesh Kumar's session displayed behavioral signals — typing rhythm and mouse movement — inconsistent with his historical profile. Step-up authentication was triggered rather than an immediate lock, pending manager confirmation.",
    tech: "Feature deviations: mouse_path divergence 9.1, typing_speed delta 38%, login_hour outside 95th percentile baseline window. Combined anomaly score 0.71 — below auto-block threshold, above monitor threshold.",
    reg: "No confirmed unauthorized access to personal data has occurred; the session remains under active monitoring with restricted scope. No regulatory notification is currently required.",
  },
];

/* ============================================================ PRIMITIVES ============================================================ */

function Panel({ children, style, glow, className }) {
  return (
    <div className={className} style={{
      background: `linear-gradient(180deg, ${S.card} 0%, ${S.cardAlt} 100%)`,
      border: `1px solid ${S.border}`, borderRadius: 16, padding: 20,
      boxShadow: glow ? `0 0 0 1px ${tone(glow)}22, 0 0 28px -10px ${tone(glow)}66` : "0 4px 24px -12px rgba(0,0,0,0.6)",
      position: "relative", overflow: "hidden", ...style,
    }}>{children}</div>
  );
}

function GlassPanel({ children, style }) {
  return (
    <div style={{
      background: `linear-gradient(160deg, ${K.glass} 0%, #0C0B18 100%)`,
      border: `1px solid ${K.violet}33`, borderRadius: 16, padding: 20,
      boxShadow: `0 0 32px -14px ${K.violet}77`, ...style,
    }}>{children}</div>
  );
}

function Badge({ t = "text", children, icon: Icon }) {
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 6, fontSize: 10.5, fontWeight: 700,
      letterSpacing: 0.5, textTransform: "uppercase", color: tone(t), background: toneBg(t),
      border: `1px solid ${tone(t)}40`, borderRadius: 999, padding: "4px 10px", fontFamily: F_MONO,
    }}>{Icon && <Icon size={11} />}{children}</span>
  );
}

function Heading({ icon: Icon, children, right, glow }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {Icon && <Icon size={15} color={glow ? K.cyan : S.mint} />}
        <h3 style={{ margin: 0, fontFamily: F_DISPLAY, fontSize: 13, fontWeight: 600, letterSpacing: 0.5, textTransform: "uppercase", color: S.textDim }}>{children}</h3>
      </div>
      {right}
    </div>
  );
}

function Gauge({ value, t, size = 84, label }) {
  const r = (size - 12) / 2, c = 2 * Math.PI * r, pct = Math.max(0, Math.min(100, value));
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={S.border} strokeWidth="7" />
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={tone(t)} strokeWidth="7"
          strokeDasharray={c} strokeDashoffset={c - (pct / 100) * c} strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`} style={{ transition: "stroke-dashoffset 0.8s cubic-bezier(.4,0,.2,1)" }} />
        <text x="50%" y="47%" textAnchor="middle" fill={S.text} fontSize={size * 0.24} fontWeight="800" fontFamily={F_MONO} dominantBaseline="middle">{Math.round(pct)}</text>
      </svg>
      <span style={{ fontSize: 10.5, color: S.textDim, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</span>
    </div>
  );
}

function Sparkline({ data, t, width = 100, height = 30 }) {
  const max = Math.max(...data), min = Math.min(...data);
  const pts = data.map((v, i) => `${(i / (data.length - 1)) * width},${height - ((v - min) / (max - min || 1)) * height}`).join(" ");
  return (
    <svg width={width} height={height}>
      <polyline points={pts} fill="none" stroke={tone(t)} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx={width} cy={height - ((data[data.length - 1] - min) / (max - min || 1)) * height} r="3" fill={tone(t)} />
    </svg>
  );
}

function btn(color, ghost) {
  return {
    display: "inline-flex", alignItems: "center", gap: 6, padding: "8px 14px", borderRadius: 9,
    border: `1px solid ${ghost ? S.border : color}`, background: ghost ? "transparent" : `${color}18`,
    color: ghost ? S.textDim : color, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: F_BODY,
  };
}

/* ============================================================ TRUST FABRIC (HERO) ============================================================ */

function TrustFabric({ users, selected, setSelected, rippleId, height = 380 }) {
  const allNodes = useMemo(() => {
    const featured = Object.values(users).map((u, i) => ({ ...u, featured: true, ring: 1 }));
    const generic = GENERIC_NODES.map(g => ({ ...g, featured: false, ring: 2, t: g.risk > 20 ? "amber" : "green", color: g.risk > 20 ? S.amber : S.green }));
    return [...featured, ...generic];
  }, [users]);

  const cx = 300, cy = height / 2;
  const positioned = useMemo(() => {
    const featured = allNodes.filter(n => n.featured);
    const generic = allNodes.filter(n => !n.featured);
    const fr = Math.min(height, 600) * 0.32;
    const gr = Math.min(height, 600) * 0.46;
    const fPos = featured.map((n, i) => {
      const a = (i / featured.length) * Math.PI * 2 - Math.PI / 2;
      return { ...n, x: cx + Math.cos(a) * fr, y: cy + Math.sin(a) * fr };
    });
    const gPos = generic.map((n, i) => {
      const a = (i / generic.length) * Math.PI * 2 + 0.3;
      return { ...n, x: cx + Math.cos(a) * gr, y: cy + Math.sin(a) * gr };
    });
    return [...fPos, ...gPos];
  }, [allNodes, height]);

  return (
    <div style={{ position: "relative", width: "100%", height }}>
      <svg viewBox={`0 0 600 ${height}`} width="100%" height={height} style={{ overflow: "visible" }}>
        <defs>
          <radialGradient id="coreGlow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor={K.cyan} stopOpacity="0.5" />
            <stop offset="100%" stopColor={K.cyan} stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* edges */}
        {positioned.map(n => {
          const isRipple = rippleId === n.id;
          return (
            <line key={`e-${n.id}`} x1={cx} y1={cy} x2={n.x} y2={n.y}
              stroke={n.color} strokeOpacity={n.id === selected ? 0.85 : 0.28}
              strokeWidth={n.id === selected ? 2 : 1}
              strokeDasharray="4 5"
              style={{ animation: `dashflow 1.6s linear infinite${isRipple ? ", ripple 0.9s ease-out" : ""}` }} />
          );
        })}
        {/* core */}
        <circle cx={cx} cy={cy} r={54} fill="url(#coreGlow)" />
        <circle cx={cx} cy={cy} r={22} fill={S.bgSoft} stroke={K.cyan} strokeWidth="2" style={{ animation: "pulseCore 3s ease-in-out infinite" }} />
        <text x={cx} y={cy + 4} textAnchor="middle" fill={K.cyan} fontSize="9" fontFamily={F_MONO} fontWeight="700">CORE</text>
        {/* nodes */}
        {positioned.map(n => {
          const active = n.id === selected;
          const r = n.featured ? 20 : 10;
          return (
            <g key={n.id} transform={`translate(${n.x},${n.y})`} style={{ cursor: "pointer" }} onClick={() => setSelected(n.id)}>
              <circle r={r + (active ? 6 : 0)} fill="none" stroke={n.color} strokeOpacity={active ? 0.6 : 0} strokeWidth="1.5" style={{ transition: "all 0.3s" }} />
              <circle r={r} fill={`${n.color}2A`} stroke={n.color} strokeWidth={active ? 2.5 : 1.5}
                style={{ filter: `drop-shadow(0 0 ${n.featured ? 8 : 3}px ${n.color})`, animation: n.featured ? "breathe 3.4s ease-in-out infinite" : undefined }} />
              {n.featured && (
                <text y={r + 14} textAnchor="middle" fill={active ? S.text : S.textDim} fontSize="10" fontFamily={F_BODY} fontWeight={active ? 700 : 500}>
                  {n.name.split(" ")[0]}
                </text>
              )}
            </g>
          );
        })}
      </svg>
      <style>{`
        @keyframes dashflow { to { stroke-dashoffset: -18; } }
        @keyframes breathe { 0%,100% { opacity: 0.9; } 50% { opacity: 1; transform: scale(1.05); } }
        @keyframes pulseCore { 0%,100% { r: 22; opacity: 0.9; } 50% { r: 25; opacity: 1; } }
        @keyframes ripple { 0% { stroke-width: 4; stroke-opacity: 1; } 100% { stroke-width: 1; stroke-opacity: 0.28; } }
      `}</style>
    </div>
  );
}

/* ============================================================ AI COPILOT ============================================================ */

function generateAnswer(query, users) {
  const q = query.toLowerCase();
  const match = Object.values(users).find(u => q.includes(u.name.split(" ")[0].toLowerCase()) || q.includes(u.id));
  if (match) {
    const reasons = match.explain.map(e => e.label.toLowerCase()).join("; ");
    return `${match.name}'s trust score is ${match.trust}% (risk ${match.risk}/100). This is driven by: ${reasons}. Current recommendation: ${match.recommendation}.`;
  }
  if (q.includes("honeypot") || q.includes("decoy")) {
    return "2 of 4 deployed decoy files have been interacted with this cycle — CEO_Credentials.docx was opened and Payroll_Master.xlsx was copied, both by the same flagged session. Salary_2026.xlsx and Audit_Backup.zip remain untouched.";
  }
  if (q.includes("critical") || q.includes("incident")) {
    return "There is 1 critical incident open: Amit Shah's session, isolated after a 4.2x baseline download rate and a honeypot interaction. A DPDP incident report has been drafted (DPDP-INC-2026-0031).";
  }
  if (q.includes("zero trust") || q.includes("policy")) {
    return "Zero Trust policy evaluates every action independently — login, search, database access, download, copy, USB, email — rather than trusting a session for its full duration. A single verified login does not authorize everything that follows.";
  }
  return "I can answer questions about any monitored user, open incidents, honeypot activity, or Zero Trust policy — try asking 'why is Rajesh flagged?' or 'any critical incidents?'";
}

function CopilotBar({ users, onAsk }) {
  const [q, setQ] = useState("");
  const [log, setLog] = useState([
    { role: "ai", text: "Ask me about any user, incident, or policy on the fabric." },
  ]);
  const [open, setOpen] = useState(true);
  const listRef = useRef(null);

  const submit = () => {
    if (!q.trim()) return;
    const answer = generateAnswer(q, users);
    setLog(l => [...l, { role: "user", text: q }, { role: "ai", text: answer }]);
    onAsk && onAsk(q, users);
    setQ("");
  };

  useEffect(() => { if (listRef.current) listRef.current.scrollTop = listRef.current.scrollHeight; }, [log]);

  return (
    <div style={{
      position: "sticky", bottom: 0, left: 0, right: 0, zIndex: 30,
      background: `linear-gradient(180deg, transparent 0%, ${S.bg} 22%)`, padding: "14px 20px 18px",
    }}>
      <div style={{ maxWidth: 900, margin: "0 auto" }}>
        {open && log.length > 1 && (
          <div ref={listRef} style={{
            maxHeight: 160, overflowY: "auto", marginBottom: 8, display: "flex", flexDirection: "column", gap: 8,
            background: K.glass, border: `1px solid ${K.violet}33`, borderRadius: 12, padding: 12,
          }}>
            {log.map((m, i) => (
              <div key={i} style={{
                fontSize: 12, lineHeight: 1.5, color: m.role === "ai" ? S.text : K.cyan,
                display: "flex", gap: 8,
              }}>
                <span style={{ fontFamily: F_MONO, fontSize: 10, color: m.role === "ai" ? K.violet : S.textFaint, flexShrink: 0, marginTop: 2 }}>
                  {m.role === "ai" ? "AI" : "YOU"}
                </span>
                <span>{m.text}</span>
              </div>
            ))}
          </div>
        )}
        <div style={{
          display: "flex", alignItems: "center", gap: 10, background: K.glass,
          border: `1px solid ${K.violet}55`, borderRadius: 14, padding: "10px 14px",
          boxShadow: `0 0 30px -10px ${K.violet}88`,
        }}>
          <Sparkles size={16} color={K.violet} />
          <input
            value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === "Enter" && submit()}
            placeholder="Ask SaathiShield — e.g. 'Why is Rajesh flagged?'"
            style={{
              flex: 1, background: "transparent", border: "none", outline: "none", color: S.text,
              fontSize: 13, fontFamily: F_BODY,
            }}
          />
          <Mic size={15} color={S.textFaint} style={{ cursor: "pointer" }} />
          <button onClick={submit} style={{
            display: "flex", alignItems: "center", justifyContent: "center", width: 30, height: 30,
            borderRadius: 9, border: "none", background: K.violet, cursor: "pointer",
          }}><Send size={13} color="#0A0F1C" /></button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ EXPLANATION DEPTH TOGGLE ============================================================ */

function ExplainDepthToggle({ value, setValue }) {
  const opts = ["Executive", "Technical", "Regulatory"];
  return (
    <div style={{ display: "inline-flex", background: S.bgSoft, borderRadius: 9, padding: 3, border: `1px solid ${S.border}` }}>
      {opts.map(o => (
        <button key={o} onClick={() => setValue(o)} style={{
          padding: "6px 12px", borderRadius: 7, border: "none", cursor: "pointer",
          background: value === o ? K.violetSoft : "transparent", color: value === o ? K.violet : S.textDim,
          fontSize: 11, fontWeight: 700, fontFamily: F_BODY,
        }}>{o}</button>
      ))}
    </div>
  );
}

/* ============================================================ COMMAND RAIL (NAV) ============================================================ */

const NAV = [
  { key: "command", label: "Command Deck", icon: LayoutGrid },
  { key: "users", label: "Users", icon: Users },
  { key: "zerotrust", label: "Zero Trust", icon: GitBranch },
  { key: "honeypot", label: "Honeypot", icon: Flame },
  { key: "branches", label: "Branch Map", icon: MapPin },
  { key: "compliance", label: "Compliance", icon: ClipboardList },
  { key: "reports", label: "Reports", icon: FileText },
  { key: "settings", label: "Settings", icon: SettingsIcon },
];

function Rail({ page, setPage }) {
  return (
    <div style={{ width: 220, flexShrink: 0, background: S.bgSoft, borderRight: `1px solid ${S.border}`, display: "flex", flexDirection: "column", padding: "18px 12px" }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "4px 8px 22px" }}>
        <div style={{ width: 34, height: 34, borderRadius: 9, background: `linear-gradient(135deg, ${S.mint}, ${K.violet})`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 18px -2px ${K.violet}` }}>
          <Shield size={18} color="#06120E" strokeWidth={2.5} />
        </div>
        <div>
          <div style={{ fontWeight: 700, fontSize: 15, color: S.text, fontFamily: F_DISPLAY }}>SaathiShield</div>
          <div style={{ fontSize: 9, color: S.textFaint, fontFamily: F_MONO, letterSpacing: 0.5 }}>TRUST FABRIC</div>
        </div>
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        {NAV.map(item => {
          const active = page === item.key;
          const Icon = item.icon;
          return (
            <button key={item.key} onClick={() => setPage(item.key)} style={{
              display: "flex", alignItems: "center", gap: 10, padding: "9px 12px", borderRadius: 9,
              border: "none", cursor: "pointer", textAlign: "left",
              background: active ? S.mintSoft : "transparent", color: active ? S.mint : S.textDim,
              fontSize: 13, fontWeight: active ? 700 : 500, fontFamily: F_BODY,
            }}><Icon size={15} />{item.label}</button>
          );
        })}
      </div>
      <div style={{ marginTop: "auto", padding: 12, borderRadius: 12, background: S.card, border: `1px solid ${S.border}` }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11, color: S.mint, fontWeight: 700 }}>
          <Radio size={12} className="pulse-dot" /> FABRIC LIVE
        </div>
        <div style={{ fontSize: 10, color: S.textFaint, marginTop: 4, lineHeight: 1.5 }}>
          Isolation Forest · 10 behavioral features · WebSocket stream
        </div>
      </div>
    </div>
  );
}

/* ============================================================ COMMAND DECK PAGE ============================================================ */

function CommandDeck({ users, selected, setSelected, rippleId }) {
  const u = users[selected];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(6, 1fr)", gap: 10 }}>
        {KPIS.map(k => {
          const Icon = k.icon;
          return (
            <Panel key={k.label} style={{ padding: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <div style={{ fontSize: 10, color: S.textDim, fontWeight: 600, maxWidth: 90, lineHeight: 1.3 }}>{k.label}</div>
                <Icon size={14} color={tone(k.t)} />
              </div>
              <div style={{ marginTop: 8, fontSize: 21, fontWeight: 800, color: tone(k.t), fontFamily: F_MONO }}>{k.value}</div>
            </Panel>
          );
        })}
      </div>

      <Panel glow="mint" style={{ padding: 0, overflow: "hidden" }}>
        <div style={{ padding: "18px 20px 0" }}>
          <Heading icon={ScanLine} right={<Badge t="mint" icon={Radio}>Live current flow</Badge>}>Trust Fabric — Institution-Wide View</Heading>
        </div>
        <TrustFabric users={users} selected={selected} setSelected={setSelected} rippleId={rippleId} />
      </Panel>

      <div style={{ display: "grid", gridTemplateColumns: "1.1fr 1fr", gap: 16 }}>
        <Panel glow={u.t}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <div style={{ fontSize: 17, fontWeight: 800, color: S.text, fontFamily: F_DISPLAY }}>{u.name}</div>
              <div style={{ fontSize: 12, color: S.textDim }}>{u.role} · {u.dept}</div>
            </div>
            <Badge t={u.t}>{u.status}</Badge>
          </div>
          <div style={{ display: "flex", gap: 22, margin: "18px 0", alignItems: "center" }}>
            <Gauge value={u.risk} t={u.risk > 70 ? "red" : u.risk > 40 ? "amber" : "green"} label="Risk" />
            <Gauge value={u.trust} t={u.trust > 70 ? "green" : u.trust > 40 ? "amber" : "red"} label="Trust" />
            <div>
              <div style={{ fontSize: 10, color: S.textFaint, fontWeight: 700, marginBottom: 6, textTransform: "uppercase" }}>Trust Forecast (+2h)</div>
              <Sparkline data={u.forecast} t={u.t} width={110} height={34} />
              <div style={{ fontSize: 10.5, color: tone(u.t), marginTop: 4 }}>
                {u.t === "green" ? "Stable trajectory" : `Projected risk ${Math.min(100, u.forecast[u.forecast.length - 1] + 8)} in ~40min if unchanged`}
              </div>
            </div>
          </div>
          <div style={{ padding: "9px 12px", borderRadius: 9, background: toneBg(u.t), border: `1px solid ${tone(u.t)}33`, fontSize: 12, fontWeight: 600, color: tone(u.t) }}>
            {u.recommendation}
          </div>
        </Panel>

        <GlassPanel>
          <Heading icon={Cpu} glow>Explainable AI</Heading>
          <div style={{ display: "flex", flexDirection: "column", gap: 9 }}>
            {u.explain.map((e, i) => (
              <div key={i}>
                <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11.5, marginBottom: 4 }}>
                  <span style={{ color: S.text }}>{e.label}</span>
                  <span style={{ color: K.cyan, fontFamily: F_MONO, fontWeight: 700 }}>+{e.w}</span>
                </div>
                <div style={{ height: 5, background: "rgba(255,255,255,0.06)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${e.w * 10}%`, height: "100%", background: K.cyan, borderRadius: 4 }} />
                </div>
              </div>
            ))}
          </div>
        </GlassPanel>
      </div>
    </div>
  );
}

/* ============================================================ USERS PAGE (detail + selector + replay) ============================================================ */

function UsersPage({ users, selected, setSelected }) {
  const u = users[selected];
  const events = SESSION_EVENTS[selected];
  const [scrub, setScrub] = useState(events.length - 1);
  const cur = events[Math.min(scrub, events.length - 1)];

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={Users}>Users</Heading>
      <div style={{ display: "grid", gridTemplateColumns: "260px 1fr", gap: 16 }}>
        <Panel>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {Object.values(users).map(usr => (
              <button key={usr.id} onClick={() => { setSelected(usr.id); setScrub(SESSION_EVENTS[usr.id].length - 1); }} style={{
                display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px",
                borderRadius: 10, border: `1px solid ${usr.id === selected ? tone(usr.t) : S.border}`,
                background: usr.id === selected ? toneBg(usr.t) : "transparent", cursor: "pointer",
              }}>
                <div style={{ textAlign: "left" }}>
                  <div style={{ fontSize: 12.5, fontWeight: 700, color: S.text }}>{usr.name}</div>
                  <div style={{ fontSize: 10.5, color: S.textFaint }}>{usr.role}</div>
                </div>
                <span style={{ fontSize: 11, fontFamily: F_MONO, color: tone(usr.t), fontWeight: 700 }}>{usr.risk}</span>
              </button>
            ))}
          </div>
        </Panel>
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Panel glow={u.t}>
            <div style={{ display: "flex", justifyContent: "space-between" }}>
              <div>
                <div style={{ fontSize: 17, fontWeight: 800, color: S.text, fontFamily: F_DISPLAY }}>{u.name}</div>
                <div style={{ fontSize: 12, color: S.textDim }}>{u.role} · {u.dept}</div>
              </div>
              <Badge t={u.t}>{u.status}</Badge>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 16 }}>
              <div style={{ padding: 12, borderRadius: 10, background: "rgba(255,255,255,0.03)", border: `1px solid ${S.border}` }}>
                <div style={{ fontSize: 10, color: S.textFaint, fontWeight: 700, marginBottom: 6 }}>PERMISSIONS</div>
                {u.permissions.map(p => <div key={p} style={{ fontSize: 12, color: S.textDim, padding: "2px 0" }}>• {p}</div>)}
              </div>
              <div style={{ padding: 12, borderRadius: 10, background: "rgba(255,255,255,0.03)", border: `1px solid ${S.border}` }}>
                <div style={{ fontSize: 10, color: S.textFaint, fontWeight: 700, marginBottom: 6 }}>SIGNALS</div>
                <div style={{ fontSize: 12, color: S.textDim, padding: "2px 0" }}>Typing: {u.typingWpm} WPM</div>
                <div style={{ fontSize: 12, color: S.textDim, padding: "2px 0" }}>Mouse deviation: {u.mouseDeviation}%</div>
                <div style={{ fontSize: 12, color: S.textDim, padding: "2px 0" }}>Login: {u.loginHour}</div>
              </div>
            </div>
          </Panel>

          <Panel>
            <Heading icon={Clock} right={<span style={{ fontSize: 11, color: S.textFaint, fontFamily: F_MONO }}>{cur.t}</span>}>Session Replay Scrubber</Heading>
            <input type="range" min={0} max={events.length - 1} value={scrub} onChange={e => setScrub(Number(e.target.value))}
              style={{ width: "100%", accentColor: tone(cur.tone === "orange" ? "amber" : cur.tone) }} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              {events.map((e, i) => <span key={i} style={{ fontSize: 8.5, color: i <= scrub ? tone(e.tone === "orange" ? "amber" : e.tone) : S.textFaint }}>{e.label}</span>)}
            </div>
            <div style={{ marginTop: 16, display: "flex", gap: 20, alignItems: "center" }}>
              <Gauge value={cur.risk} t={cur.risk > 70 ? "red" : cur.risk > 40 ? "amber" : "green"} size={68} label="Risk" />
              <Gauge value={cur.trust} t={cur.trust > 70 ? "green" : cur.trust > 40 ? "amber" : "red"} size={68} label="Trust" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 700, color: S.text }}>{cur.label}</div>
                <div style={{ fontSize: 11.5, color: S.textDim, marginTop: 2 }}>{cur.detail}</div>
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </div>
  );
}

/* ============================================================ ZERO TRUST PAGE ============================================================ */

function ZeroTrustPage({ users, selected, setSelected }) {
  const verdicts = ZT_VERDICTS[selected];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={GitBranch}>Zero Trust Engine — Continuous Action Evaluation</Heading>
      <Panel>
        <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
          {Object.values(users).map(u => (
            <button key={u.id} onClick={() => setSelected(u.id)} style={btn(tone(u.t), u.id !== selected)}>{u.name.split(" ")[0]}</button>
          ))}
        </div>
        <div style={{ display: "flex", alignItems: "center", overflowX: "auto", paddingBottom: 8 }}>
          {ZT_STEPS.map((step, i) => {
            const verdict = verdicts[i]; const t = V_TONE[verdict];
            return (
              <React.Fragment key={step}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center", minWidth: 96 }}>
                  <div style={{ width: 46, height: 46, borderRadius: 13, background: toneBg(t), border: `1.5px solid ${tone(t)}`, display: "flex", alignItems: "center", justifyContent: "center", boxShadow: `0 0 16px -4px ${tone(t)}` }}>
                    <span style={{ fontSize: 10, fontWeight: 800, color: tone(t), fontFamily: F_MONO }}>{i + 1}</span>
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 700, color: S.text, marginTop: 8 }}>{step}</div>
                  <div style={{ fontSize: 9, fontWeight: 800, color: tone(t), marginTop: 3, fontFamily: F_MONO }}>{verdict}</div>
                </div>
                {i < ZT_STEPS.length - 1 && <div style={{ width: 20, height: 2, background: S.border, marginBottom: 28 }} />}
              </React.Fragment>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

/* ============================================================ HONEYPOT PAGE ============================================================ */

function HoneypotPage({ pots }) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={Flame}>Honeypot Center</Heading>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14 }}>
        {pots.map(p => (
          <Panel key={p.name} glow={p.t}>
            <FileWarning size={18} color={tone(p.t)} />
            <div style={{ fontSize: 12.5, fontWeight: 700, color: S.text, marginTop: 10, wordBreak: "break-word" }}>{p.name}</div>
            <div style={{ marginTop: 8 }}><Badge t={p.t}>{p.status}</Badge></div>
          </Panel>
        ))}
      </div>
    </div>
  );
}

/* ============================================================ BRANCH MAP PAGE ============================================================ */

function BranchMap() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={MapPin}>Branch Risk Map — Tamil Nadu & South India</Heading>
      <Panel>
        <div style={{ fontSize: 12, color: S.textDim, marginBottom: 16 }}>
          Aggregate risk score by branch, illustrating institution-scale coverage beyond individual sessions.
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
          {BRANCHES.map(b => {
            const t = b.risk > 60 ? "red" : b.risk > 25 ? "amber" : "green";
            return (
              <div key={b.name} style={{
                padding: 14, borderRadius: 12, background: toneBg(t), border: `1px solid ${tone(t)}44`,
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <MapPin size={12} color={tone(t)} />
                  <span style={{ fontSize: 12, fontWeight: 700, color: S.text }}>{b.name}</span>
                </div>
                <div style={{ fontSize: 20, fontWeight: 800, color: tone(t), fontFamily: F_MONO, marginTop: 6 }}>{b.risk}</div>
              </div>
            );
          })}
        </div>
      </Panel>
    </div>
  );
}

/* ============================================================ COMPLIANCE PAGE ============================================================ */

function CompliancePage() {
  const [depth, setDepth] = useState("Executive");
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={ClipboardList} right={<ExplainDepthToggle value={depth} setValue={setDepth} />}>DPDP Act Compliance</Heading>
      {COMPLIANCE_INCIDENTS.map(inc => (
        <Panel key={inc.id} glow={inc.t}>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <div>
              <div style={{ fontSize: 11, color: S.textFaint, fontFamily: F_MONO }}>{inc.id}</div>
              <div style={{ fontSize: 15, fontWeight: 700, color: S.text, marginTop: 3 }}>{inc.type}</div>
            </div>
            <Badge t={inc.t}>{inc.risk} Risk</Badge>
          </div>
          <div style={{ marginTop: 14, padding: 14, borderRadius: 10, background: "rgba(255,255,255,0.03)", border: `1px solid ${S.border}`, fontSize: 12.5, color: S.textDim, lineHeight: 1.7 }}>
            {depth === "Executive" && inc.exec}
            {depth === "Technical" && inc.tech}
            {depth === "Regulatory" && inc.reg}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginTop: 14 }}>
            <div><div style={{ fontSize: 9.5, color: S.textFaint, fontWeight: 700 }}>AFFECTED USER</div><div style={{ fontSize: 12, color: S.text, marginTop: 3 }}>{inc.user}</div></div>
            <div><div style={{ fontSize: 9.5, color: S.textFaint, fontWeight: 700 }}>POTENTIAL PERSONAL DATA</div><div style={{ fontSize: 12, color: S.text, marginTop: 3 }}>{inc.data}</div></div>
          </div>
        </Panel>
      ))}
    </div>
  );
}

/* ============================================================ REPORTS PAGE ============================================================ */

function ReportsPage({ users }) {
  const barData = Object.values(users).map(u => ({ name: u.name.split(" ")[0], risk: u.risk, trust: u.trust }));
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={FileText} right={<button style={btn(S.mint)}><Download size={13} /> Export PDF</button>}>Reports</Heading>
      <Panel>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={barData}>
            <CartesianGrid stroke={S.border} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="name" stroke={S.textFaint} fontSize={11} axisLine={{ stroke: S.border }} tickLine={false} />
            <YAxis stroke={S.textFaint} fontSize={11} axisLine={false} tickLine={false} width={30} />
            <Tooltip contentStyle={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: 8, fontSize: 12 }} />
            <Bar dataKey="risk" fill={S.red} radius={[6, 6, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </Panel>
      <Panel>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={RISK_TREND}>
            <defs>
              {["sunita", "rajesh", "amit"].map((k, i) => (
                <linearGradient id={`rg-${k}`} key={k} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={[S.green, S.amber, S.red][i]} stopOpacity={0.5} />
                  <stop offset="100%" stopColor={[S.green, S.amber, S.red][i]} stopOpacity={0} />
                </linearGradient>
              ))}
            </defs>
            <CartesianGrid stroke={S.border} strokeDasharray="3 3" vertical={false} />
            <XAxis dataKey="t" stroke={S.textFaint} fontSize={11} axisLine={{ stroke: S.border }} tickLine={false} />
            <YAxis stroke={S.textFaint} fontSize={11} axisLine={false} tickLine={false} width={30} />
            <Tooltip contentStyle={{ background: S.card, border: `1px solid ${S.border}`, borderRadius: 8, fontSize: 12 }} />
            <Area dataKey="sunita" stroke={S.green} fill="url(#rg-sunita)" strokeWidth={2} />
            <Area dataKey="rajesh" stroke={S.amber} fill="url(#rg-rajesh)" strokeWidth={2} />
            <Area dataKey="amit" stroke={S.red} fill="url(#rg-amit)" strokeWidth={2} />
          </AreaChart>
        </ResponsiveContainer>
      </Panel>
    </div>
  );
}

/* ============================================================ SETTINGS PAGE ============================================================ */

function SettingsPage() {
  const [riskThresh, setRiskThresh] = useState(70);
  const [trustThresh, setTrustThresh] = useState(40);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Heading icon={SettingsIcon}>Settings</Heading>
      <Panel>
        <div style={{ marginBottom: 18 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
            <span style={{ color: S.textDim }}>Critical Risk Threshold</span>
            <span style={{ color: S.mint, fontFamily: F_MONO, fontWeight: 700 }}>{riskThresh}</span>
          </div>
          <input type="range" min={0} max={100} value={riskThresh} onChange={e => setRiskThresh(Number(e.target.value))} style={{ width: "100%", accentColor: S.mint }} />
        </div>
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, marginBottom: 6 }}>
            <span style={{ color: S.textDim }}>Minimum Trust Threshold</span>
            <span style={{ color: S.mint, fontFamily: F_MONO, fontWeight: 700 }}>{trustThresh}</span>
          </div>
          <input type="range" min={0} max={100} value={trustThresh} onChange={e => setTrustThresh(Number(e.target.value))} style={{ width: "100%", accentColor: S.mint }} />
        </div>
      </Panel>
      <Panel>
        <Heading icon={Layers}>Trust Score API</Heading>
        <div style={{ fontSize: 12, color: S.textDim, marginBottom: 12, lineHeight: 1.6 }}>
          The trust score computed here is designed as a shared signal, not a dashboard dead-end.
        </div>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          {["Mobile Banking", "ATM Network", "Core Banking"].map(s => (
            <span key={s} style={{ fontSize: 11, padding: "6px 12px", borderRadius: 999, background: K.violetSoft, color: K.violet, border: `1px solid ${K.violet}44`, fontFamily: F_MONO }}>{s}</span>
          ))}
        </div>
      </Panel>
    </div>
  );
}

/* ============================================================ NARRATED SIMULATION ============================================================ */

const SIM = {
  rajesh: [
    { label: "Behavior mismatch detected", commentary: "Rajesh's mouse trajectory just deviated 38% from baseline — flagging for review.", risk: 78, trust: 42 },
    { label: "Trust falling", commentary: "Trust is decaying as the session continues to diverge from his historical profile.", risk: 84, trust: 33 },
    { label: "Risk rising", commentary: "Risk score crossing the step-up authentication threshold now.", risk: 90, trust: 25 },
    { label: "OTP triggered", commentary: "Dual Token Manager Approval sent to Rajesh's manager — session not locked, just paused.", risk: 90, trust: 25 },
    { label: "Manager approved", commentary: "Step-up authentication approved. Session resumes under active monitoring.", risk: 71, trust: 55 },
    { label: "Session continues", commentary: "Trust recovering. No further escalation required at this time.", risk: 60, trust: 68 },
  ],
  amit: [
    { label: "Mass download detected", commentary: "Amit's download rate just spiked to 4.2x his baseline — this is unusual for a routine query.", risk: 96, trust: 5 },
    { label: "Honeypot injected", commentary: "Deploying a decoy file into the session to test intent.", risk: 97, trust: 4 },
    { label: "Fake file opened", commentary: "He opened CEO_Credentials.docx. That file doesn't exist in any legitimate workflow.", risk: 98, trust: 3 },
    { label: "Copy attempt", commentary: "Attempted transfer to removable media — this confirms exfiltration intent.", risk: 99, trust: 2 },
    { label: "AI detection", commentary: "Isolation Forest anomaly score: 0.99. This is as confident as the model gets.", risk: 99, trust: 1 },
    { label: "Session sandboxed", commentary: "Session isolated, database access revoked, SOC notified — all within seconds of detection.", risk: 99, trust: 1 },
    { label: "DPDP report generated", commentary: "Incident report drafted automatically for the compliance team.", risk: 99, trust: 1 },
  ],
};

function SimModal({ onClose, onApply }) {
  const [target, setTarget] = useState(null);
  const [i, setI] = useState(-1);
  const [running, setRunning] = useState(false);
  const timer = useRef(null);

  const start = (who) => { setTarget(who); setI(0); setRunning(true); };

  useEffect(() => {
    if (!running || !target) return;
    const script = SIM[target];
    if (i >= script.length) { setRunning(false); onApply(target, script[script.length - 1]); return; }
    timer.current = setTimeout(() => setI(x => x + 1), 1300);
    return () => clearTimeout(timer.current);
  }, [running, i, target]);

  const script = target ? SIM[target] : null;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(4,7,14,0.8)", backdropFilter: "blur(4px)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
      <div style={{ width: 560, background: K.glass, border: `1px solid ${K.violet}55`, borderRadius: 18, padding: 24, boxShadow: `0 24px 80px -10px ${K.violet}66` }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 15, fontWeight: 800, color: S.text, fontFamily: F_DISPLAY }}>
            <PlayCircle size={18} color={K.violet} /> Narrated Insider-Attack Simulation
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", color: S.textFaint, cursor: "pointer" }}><XCircle size={18} /></button>
        </div>
        <div style={{ fontSize: 11.5, color: S.textDim, marginBottom: 16 }}>Synthetic scenario, narrated live like a SOC analyst — no real systems affected.</div>

        {!target && (
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            <button onClick={() => start("rajesh")} style={{ textAlign: "left", padding: "14px 16px", borderRadius: 12, border: `1px solid ${S.amber}55`, background: `${S.amber}14`, color: S.amber, cursor: "pointer" }}>
              <div style={{ fontWeight: 700 }}>Scenario 1 — Rajesh Kumar</div>
              <div style={{ fontSize: 11, color: S.textDim, marginTop: 2 }}>Behavior mismatch → step-up auth → approved</div>
            </button>
            <button onClick={() => start("amit")} style={{ textAlign: "left", padding: "14px 16px", borderRadius: 12, border: `1px solid ${S.red}55`, background: `${S.red}14`, color: S.red, cursor: "pointer" }}>
              <div style={{ fontWeight: 700 }}>Scenario 2 — Amit Shah</div>
              <div style={{ fontSize: 11, color: S.textDim, marginTop: 2 }}>Mass download → honeypot → sandbox → DPDP report</div>
            </button>
          </div>
        )}

        {target && (
          <div>
            <div style={{ display: "flex", gap: 20, marginBottom: 14, justifyContent: "center" }}>
              <Gauge value={i >= 0 ? script[Math.min(i, script.length - 1)].risk : 0} t="red" size={72} label="Risk" />
              <Gauge value={i >= 0 ? script[Math.min(i, script.length - 1)].trust : 0} t="green" size={72} label="Trust" />
            </div>
            <div style={{ display: "flex", gap: 8, alignItems: "flex-start", padding: "10px 12px", borderRadius: 10, background: "rgba(139,124,255,0.08)", border: `1px solid ${K.violet}33`, marginBottom: 12, minHeight: 44 }}>
              <MessageSquareText size={14} color={K.cyan} style={{ flexShrink: 0, marginTop: 2 }} />
              <span style={{ fontSize: 12, color: S.text, lineHeight: 1.5 }}>{i >= 0 && i < script.length ? script[i].commentary : "Scenario complete."}</span>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 6, maxHeight: 160, overflowY: "auto" }}>
              {script.map((s, idx) => (
                <div key={idx} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, padding: "5px 8px", borderRadius: 7, color: idx <= i ? S.text : S.textFaint, opacity: idx <= i ? 1 : 0.5 }}>
                  {idx < i ? <CheckCircle2 size={13} color={S.mint} /> : idx === i && running ? <Zap size={13} color={S.amber} /> : <span style={{ width: 13 }} />}
                  {s.label}
                </div>
              ))}
            </div>
            {!running && i >= script.length && (
              <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
                <button onClick={() => { setTarget(null); setI(-1); }} style={btn(S.textDim, true)}><RotateCcw size={13} /> Run Another</button>
                <button onClick={onClose} style={btn(K.violet)}>Close & Apply</button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* ============================================================ APP ============================================================ */

export default function SaathiShieldEngine() {
  const [page, setPage] = useState("command");
  const [selected, setSelected] = useState("rajesh");
  const [users, setUsers] = useState(FEATURED);
  const [pots, setPots] = useState(HONEYPOTS);
  const [showSim, setShowSim] = useState(false);
  const [rippleId, setRippleId] = useState(null);

  const applySim = useCallback((who, finalState) => {
    setUsers(prev => ({ ...prev, [who]: { ...prev[who], risk: finalState.risk, trust: finalState.trust } }));
    setRippleId(who);
    setTimeout(() => setRippleId(null), 900);
    if (who === "amit") setPots(prev => prev.map(p => p.name === "CEO_Credentials.docx" ? { ...p, status: "Copied", t: "red" } : p));
  }, []);

  const pages = {
    command: <CommandDeck users={users} selected={selected} setSelected={setSelected} rippleId={rippleId} />,
    users: <UsersPage users={users} selected={selected} setSelected={setSelected} />,
    zerotrust: <ZeroTrustPage users={users} selected={selected} setSelected={setSelected} />,
    honeypot: <HoneypotPage pots={pots} />,
    branches: <BranchMap />,
    compliance: <CompliancePage />,
    reports: <ReportsPage users={users} />,
    settings: <SettingsPage />,
  };

  return (
    <div style={{ display: "flex", height: "100vh", background: S.bg, color: S.text, fontFamily: F_BODY, overflow: "hidden" }}>
      <style>{`
        ${FONTS}
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: ${S.border}; border-radius: 8px; }
        @keyframes pulse { 0%,100% { opacity: 1; } 50% { opacity: 0.35; } }
        .pulse-dot { animation: pulse 1.6s ease-in-out infinite; }
        input[type=range] { height: 4px; background: ${S.border}; border-radius: 4px; -webkit-appearance: none; }
        input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 14px; height: 14px; border-radius: 99px; background: ${S.mint}; cursor: pointer; }
      `}</style>

      <Rail page={page} setPage={setPage} />

      <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 24px 0" }}>
          <div>
            <div style={{ fontSize: 19, fontWeight: 700, color: S.text, fontFamily: F_DISPLAY }}>SaathiShield Engine — The Trust Fabric</div>
            <div style={{ fontSize: 11, color: S.textDim }}>Every employee is a thread in the fabric. SaathiShield watches the weave.</div>
          </div>
          <button onClick={() => setShowSim(true)} style={btn(K.violet)}><PlayCircle size={14} /> Run Insider Attack</button>
        </div>

        <div style={{ flex: 1, overflowY: "auto", padding: "20px 24px 0" }}>
          {pages[page]}
        </div>

        <CopilotBar users={users} />
      </div>

      {showSim && <SimModal onClose={() => setShowSim(false)} onApply={applySim} />}
    </div>
  );
}
