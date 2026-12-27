import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL } from "../../api/config";

const REFRESH_INTERVAL = 60;
const MONTHS_SHORT = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const LEAVE_COLORS = { CL: "#2563eb", SL: "#9333ea", EL: "#16a34a", STL: "#b45309", LWP: "#dc2626" };
const LEAVE_LABELS = { CL: "Casual Leave", SL: "Sick Leave", EL: "Earned Leave", STL: "Study Leave", LWP: "Leave Without Pay" };
const DEPT_COLORS  = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2","#65a30d","#c026d3"];

const S = {
  page:     { background: "#f5f6fa", minHeight: "100vh", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  filterBar:{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "12px 18px", marginBottom: 16, display: "flex", alignItems: "center", gap: 10, boxShadow: "0 1px 3px rgba(0,0,0,.04)", flexWrap:"wrap" },
  fsel:     { padding: "7px 12px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 13, color: "#111827", outline: "none", background: "#fff", cursor: "pointer" },
  grid:     { display: "grid", gridTemplateColumns: "1.6fr 1fr", gap: 16, marginBottom: 16 },
  card:     { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px", boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
  cardFull: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px", boxShadow: "0 1px 3px rgba(0,0,0,.04)", marginBottom: 16 },
  ct:       { fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 2 },
  cs:       { fontSize: 11, color: "#9ca3af", marginBottom: 16 },
};

function CountdownRing({ countdown, refreshing, total, onClick }) {
  const progress = ((total - countdown) / total) * 100;
  return (
    <button onClick={onClick} title={`Auto-refreshes in ${countdown}s`}
      style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 14px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:9, fontSize:13, cursor:"pointer", fontWeight:500, marginLeft:"auto" }}>
      <svg width="18" height="18" viewBox="0 0 36 36" style={{ flexShrink:0 }}>
        <circle cx="18" cy="18" r="15" fill="none" stroke="#bfdbfe" strokeWidth="3"/>
        <circle cx="18" cy="18" r="15" fill="none" stroke="#2563eb" strokeWidth="3"
          strokeDasharray={`${2*Math.PI*15}`}
          strokeDashoffset={`${2*Math.PI*15*(1-progress/100)}`}
          strokeLinecap="round" transform="rotate(-90 18 18)"
          style={{ transition:"stroke-dashoffset 1s linear" }}/>
        <text x="18" y="22" textAnchor="middle" fontSize="12" fill="#2563eb" fontWeight="bold">
          {refreshing ? "↻" : countdown}
        </text>
      </svg>
      {refreshing ? "Refreshing…" : "Refresh"}
    </button>
  );
}

function BarChart({ data, year }) {
  const max = Math.max(...data, 1);
  const steps = [max, Math.round(max * 0.66), Math.round(max * 0.33), 0];
  return (
    <div style={{ position: "relative", paddingLeft: 28 }}>
      <div style={{ position: "absolute", left: 0, top: 0, bottom: 24, display: "flex", flexDirection: "column", justifyContent: "space-between", pointerEvents: "none" }}>
        {steps.map(s => <span key={s} style={{ fontSize: 10, color: "#d1d5db" }}>{s}</span>)}
      </div>
      <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 160, paddingBottom: 24 }}>
        {data.map((v, i) => {
          const h = max > 0 ? Math.round((v / max) * 130) : 0;
          const opacity = 0.5 + 0.5 * (max > 0 ? v / max : 0);
          return (
            <div key={i} style={{ display: "flex", flexDirection: "column", alignItems: "center", flex: 1, height: "100%", justifyContent: "flex-end" }}>
              <span style={{ fontSize: 10, fontWeight: 600, color: "#374151", marginBottom: 3 }}>{v || ""}</span>
              <div style={{ width: "100%", height: Math.max(h, v > 0 ? 4 : 0), borderRadius: "5px 5px 0 0", background: "#2563eb", opacity, minWidth: 18, cursor: "pointer" }} title={`${MONTHS_SHORT[i]} ${year}: ${v} leaves`} />
              <span style={{ fontSize: 10, color: "#9ca3af", marginTop: 5 }}>{MONTHS_SHORT[i]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function DonutChart({ pieData }) {
  const total = pieData.reduce((s, d) => s + d.value, 0);
  if (total === 0) return <div style={{ textAlign: "center", color: "#9ca3af", padding: 20 }}>No data</div>;
  const cx = 65, cy = 65, r = 50, ir = 28;
  let start = 0;
  const slices = pieData.map(d => {
    const angle = (d.value / total) * 2 * Math.PI;
    const x1=cx+r*Math.sin(start), y1=cy-r*Math.cos(start);
    const x2=cx+r*Math.sin(start+angle), y2=cy-r*Math.cos(start+angle);
    const ix1=cx+ir*Math.sin(start), iy1=cy-ir*Math.cos(start);
    const ix2=cx+ir*Math.sin(start+angle), iy2=cy-ir*Math.cos(start+angle);
    const large = angle > Math.PI ? 1 : 0;
    const path = `M${ix1},${iy1} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} L${ix2},${iy2} A${ir},${ir} 0 ${large},0 ${ix1},${iy1}Z`;
    start += angle;
    return { ...d, path };
  });
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
      <svg width="130" height="130" viewBox="0 0 130 130" style={{ flexShrink: 0 }}>
        {slices.map(s => <path key={s.name} d={s.path} fill={s.color} stroke="#fff" strokeWidth="1.5" />)}
        <text x="65" y="62" textAnchor="middle" fontSize="11" fill="#9ca3af">Total</text>
        <text x="65" y="76" textAnchor="middle" fontSize="14" fontWeight="600" fill="#111827">{total}</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
        {pieData.map(d => (
          <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 12, color: "#374151" }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: d.color, flexShrink: 0 }} />
            <span>{d.name}</span>
            <span style={{ fontWeight: 600, color: "#111827", marginLeft: "auto", paddingLeft: 12 }}>{Math.round((d.value / total) * 100)}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function HBarChart({ deptData }) {
  const max = Math.max(...deptData.map(d => d.leaves), 1);
  if (deptData.length === 0) return <div style={{ textAlign: "center", color: "#9ca3af", padding: 20 }}>No data</div>;
  return (
    <div>
      {deptData.map((d, i) => (
        <div key={d.name} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
          <div style={{ fontSize: 12, color: "#374151", width: 130, flexShrink: 0, textAlign: "right", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{d.name}</div>
          <div style={{ flex: 1, background: "#f3f4f6", borderRadius: 20, height: 10, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 20, background: DEPT_COLORS[i % DEPT_COLORS.length], width: `${Math.round((d.leaves / max) * 100)}%`, transition: "width .6s ease" }} />
          </div>
          <div style={{ fontSize: 11, fontWeight: 600, color: "#374151", width: 28, textAlign: "right" }}>{d.leaves}</div>
        </div>
      ))}
    </div>
  );
}

export default function Analytics() {
  const [allLeaves,  setAllLeaves ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [countdown,  setCountdown ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,setLastUpdated] = useState(null);
  const [year,       setYear      ] = useState(new Date().getFullYear());
  const [deptF,      setDeptF     ] = useState("");
  const [years,      setYears     ] = useState([]);
  const [depts,      setDepts     ] = useState([]);

  const autoRef      = useRef(null);
  const countdownRef = useRef(null);

  const fetchData = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else        setLoading(true);
    try {
      const r = await fetch(`${API_BASE_URL}/leaves`);
      const data = r.ok ? await r.json() : [];
      const approved = data.filter(l => (l.status || "").toUpperCase() === "APPROVED");
      setAllLeaves(approved);
      const ys = [...new Set(approved.map(l => l.fromDate?.split("-")[0]).filter(Boolean))].map(Number).sort((a, b) => b - a);
      if (ys.length > 0) { setYears(ys); setYear(prev => ys.includes(prev) ? prev : ys[0]); }
      else setYears([new Date().getFullYear()]);
      const ds = [...new Set(approved.map(l => l.employee?.department).filter(Boolean))].sort();
      setDepts(ds);
      setLastUpdated(new Date());
    } catch (_) {}
    finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(REFRESH_INTERVAL);
    }
  }, []);

  useEffect(() => { fetchData(false); }, [fetchData]);

  useEffect(() => {
    autoRef.current = setInterval(() => fetchData(true), REFRESH_INTERVAL * 1000);
    return () => clearInterval(autoRef.current);
  }, [fetchData]);

  useEffect(() => {
    countdownRef.current = setInterval(() => setCountdown(c => c <= 1 ? REFRESH_INTERVAL : c - 1), 1000);
    return () => clearInterval(countdownRef.current);
  }, []);

  const handleManualRefresh = () => {
    clearInterval(autoRef.current);
    fetchData(false);
    autoRef.current = setInterval(() => fetchData(true), REFRESH_INTERVAL * 1000);
  };

  const filtered = allLeaves.filter(l => {
    const lYear = l.fromDate?.split("-")[0];
    const lDept = l.employee?.department || "";
    return String(lYear) === String(year) && (!deptF || lDept === deptF);
  });

  const monthlyData = Array(12).fill(0);
  filtered.forEach(l => {
    const m = parseInt((l.fromDate || "").split("-")[1], 10) - 1;
    if (m >= 0 && m < 12) monthlyData[m] += (l.days || 1);
  });

  const typeCounts = {};
  filtered.forEach(l => { const k = (l.leaveType || "OTHER").toUpperCase(); typeCounts[k] = (typeCounts[k] || 0) + 1; });
  const pieData = Object.entries(typeCounts).map(([k, v]) => ({ name: LEAVE_LABELS[k] || k, value: v, color: LEAVE_COLORS[k] || "#6b7280" })).sort((a, b) => b.value - a.value);

  const deptCounts = {};
  filtered.forEach(l => { const d = l.employee?.department || "Unknown"; deptCounts[d] = (deptCounts[d] || 0) + (l.days || 1); });
  const deptData = Object.entries(deptCounts).map(([name, leaves]) => ({ name, leaves })).sort((a, b) => b.leaves - a.leaves);

  const totalApproved = filtered.length;
  const totalDays     = filtered.reduce((s, l) => s + (l.days || 0), 0);
  const progress      = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  return (
    <div style={S.page}>
      <div style={{ marginBottom: 16, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: "#111827" }}>Analytics & Charts</h1>
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>Visual overview of leave trends, usage and department distribution</p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {lastUpdated && <span style={{ fontSize:11, color:"#9ca3af" }}>Updated {lastUpdated.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", second:"2-digit" })}</span>}
          <CountdownRing countdown={countdown} refreshing={refreshing} total={REFRESH_INTERVAL} onClick={handleManualRefresh}/>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height:3, background:"#e5e7eb", borderRadius:2, marginBottom:16, overflow:"hidden" }}>
        <div style={{ height:"100%", background:"linear-gradient(90deg,#2563eb,#60a5fa)", borderRadius:2, width:`${progress}%`, transition:"width 1s linear" }}/>
      </div>

      <div style={S.filterBar}>
        <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 500 }}>Filter by:</span>
        <select style={S.fsel} value={year} onChange={e => setYear(Number(e.target.value))}>
          {years.map(y => <option key={y} value={y}>Year: {y}</option>)}
        </select>
        <select style={S.fsel} value={deptF} onChange={e => setDeptF(e.target.value)}>
          <option value="">All Departments</option>
          {depts.map(d => <option key={d}>{d}</option>)}
        </select>
        {!loading && (
          <span style={{ fontSize: 12, color: "#6b7280", marginLeft: "auto" }}>
            <strong style={{ color: "#111827" }}>{totalApproved}</strong> approved leaves · <strong style={{ color: "#111827" }}>{totalDays}</strong> total days
          </span>
        )}
      </div>

      {loading ? (
        <div style={{ ...S.card, textAlign: "center", padding: 48, color: "#9ca3af" }}>Loading analytics...</div>
      ) : (
        <div style={{ opacity: refreshing ? 0.7 : 1, transition: "opacity .3s" }}>
          <div style={S.grid}>
            <div style={S.card}>
              <div style={S.ct}>Monthly leave trends</div>
              <div style={S.cs}>Total approved leave days per month — {year}{deptF ? ` · ${deptF}` : ""}</div>
              <BarChart data={monthlyData} year={year} />
            </div>
            <div style={S.card}>
              <div style={S.ct}>Leave type usage</div>
              <div style={S.cs}>Distribution across all employees</div>
              <DonutChart pieData={pieData} />
            </div>
          </div>
          <div style={S.cardFull}>
            <div style={S.ct}>Leave distribution by department</div>
            <div style={S.cs}>Total approved leave days per department{deptF ? ` · ${deptF}` : ""} — {year}</div>
            <HBarChart deptData={deptData} />
          </div>
        </div>
      )}
    </div>
  );
}