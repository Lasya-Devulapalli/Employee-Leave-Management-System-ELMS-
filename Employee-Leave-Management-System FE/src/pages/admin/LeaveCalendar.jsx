import { useState, useEffect, useRef, useCallback } from "react";
import { API_BASE_URL } from "../../api/config";

const REFRESH_INTERVAL = 60;

const LEAVE_COLORS = {
  CL:  { bg: "#bbf7d0", text: "#166534", label: "Casual Leave"      },
  SL:  { bg: "#bfdbfe", text: "#1e40af", label: "Sick Leave"        },
  EL:  { bg: "#e9d5ff", text: "#6b21a8", label: "Earned Leave"      },
  STL: { bg: "#fde68a", text: "#854d0e", label: "Study Leave"       },
  LWP: { bg: "#fee2e2", text: "#dc2626", label: "Leave Without Pay" },
};

const AV_COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2"];
const DAYS      = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
const MONTHS    = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const ini  = (n) => (n || "?").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);
const pad  = (n) => String(n).padStart(2, "0");
const dateRange = (from, to) => {
  const dates = [], end = new Date(to);
  let d = new Date(from);
  while (d <= end) { dates.push(d.toISOString().slice(0, 10)); d.setDate(d.getDate() + 1); }
  return dates;
};

const S = {
  page:      { background: "#f5f6fa", minHeight: "100vh", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  topBar:    { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 },
  navBtn:    { padding: "7px 14px", background: "#fff", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 13, color: "#374151", cursor: "pointer" },
  monthTitle:{ fontSize: 16, fontWeight: 600, color: "#111827", minWidth: 160, textAlign: "center" },
  fsel:      { padding: "7px 11px", border: "1.5px solid #e5e7eb", borderRadius: 8, fontSize: 12, color: "#111827", outline: "none", background: "#fff", cursor: "pointer" },
  todayBtn:  { padding: "7px 14px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 8, fontSize: 13, fontWeight: 500, cursor: "pointer" },
  calCard:   { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden", boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
  dayHdr:    { padding: "10px 0", textAlign: "center", fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: ".4px" },
  detPanel:  { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px", marginTop: 14, boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
  overlay:   { position: "fixed", inset: 0, background: "rgba(0,0,0,.3)", zIndex: 50, display: "flex", alignItems: "center", justifyContent: "center" },
  modal:     { background: "#fff", borderRadius: 14, padding: 22, width: 380, boxShadow: "0 20px 60px rgba(0,0,0,.15)", maxHeight: "80vh", overflowY: "auto" },
};

function CountdownRing({ countdown, refreshing, total, onClick }) {
  const progress = ((total - countdown) / total) * 100;
  return (
    <button onClick={onClick} title={`Auto-refreshes in ${countdown}s`}
      style={{ display:"flex", alignItems:"center", gap:8, padding:"7px 14px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:9, fontSize:13, cursor:"pointer", fontWeight:500 }}>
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

function LeaveChip({ leave }) {
  const c = LEAVE_COLORS[leave.leaveType] || { bg: "#f3f4f6", text: "#374151" };
  return (
    <div style={{ fontSize: 10, fontWeight: 500, padding: "2px 6px", borderRadius: 4, marginBottom: 2, whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis", background: c.bg, color: c.text, cursor: "pointer" }}
      title={`${leave.employee?.name} — ${c.label || leave.leaveType}`}>
      {leave.employee?.name || "?"}
    </div>
  );
}

function CalCell({ day, dateStr, isCurrentMonth, isToday, leaves, onSelect, onMore }) {
  const hasConflict = leaves.length >= 2;
  const shown = leaves.slice(0, 2);
  const extra = leaves.length - 2;
  return (
    <div onClick={() => isCurrentMonth && onSelect(dateStr)}
      style={{ minHeight: 90, borderRight: "1px solid #f0f1f3", borderBottom: "1px solid #f0f1f3", padding: 6, position: "relative", cursor: isCurrentMonth ? "pointer" : "default", background: isToday ? "#eff6ff" : !isCurrentMonth ? "#fafafa" : "#fff", transition: "background .12s" }}
      onMouseEnter={e => { if (isCurrentMonth && !isToday) e.currentTarget.style.background = "#fafbff"; }}
      onMouseLeave={e => { if (isCurrentMonth && !isToday) e.currentTarget.style.background = "#fff"; }}>
      <div style={{ fontSize: 12, fontWeight: 500, color: !isCurrentMonth ? "#d1d5db" : "#374151", width: 24, height: 24, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 4, ...(isToday ? { background: "#2563eb", color: "#fff", borderRadius: "50%" } : {}) }}>{day}</div>
      {shown.map((l, i) => <LeaveChip key={l.id || i} leave={l} />)}
      {extra > 0 && <div onClick={e => { e.stopPropagation(); onMore(dateStr); }} style={{ fontSize: 10, color: "#6b7280", padding: "1px 4px", cursor: "pointer" }}>+{extra} more</div>}
      {hasConflict && <div style={{ position: "absolute", top: 4, right: 4, width: 7, height: 7, background: "#ef4444", borderRadius: "50%" }} title="Conflict" />}
    </div>
  );
}

function DetailPanel({ dateStr, leaves }) {
  if (!dateStr) return (
    <div style={S.detPanel}><div style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "20px 0" }}>Select a date to view leave details</div></div>
  );
  const d = new Date(dateStr);
  const label = d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  return (
    <div style={S.detPanel}>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 12 }}>{label} — {leaves.length} employee{leaves.length !== 1 ? "s" : ""} on leave</div>
      {leaves.length === 0
        ? <div style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "16px 0" }}>No leaves on this date</div>
        : leaves.map((l, i) => {
            const c = LEAVE_COLORS[l.leaveType] || { bg: "#f3f4f6", text: "#374151", label: l.leaveType };
            return (
              <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "9px 0", borderBottom: "1px solid #f9fafb" }}>
                <div style={{ width: 30, height: 30, borderRadius: "50%", background: AV_COLORS[i % AV_COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 10, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{ini(l.employee?.name)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: "#111827" }}>{l.employee?.name || "—"}</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{l.employee?.department || "—"}</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20 }}>{c.label || l.leaveType}</span>
                  <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 3 }}>{l.fromDate} → {l.toDate}</div>
                </div>
              </div>
            );
          })}
    </div>
  );
}

function MoreModal({ dateStr, leaves, onClose }) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const label = d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <h3 style={{ fontSize: 15, fontWeight: 600, color: "#111827", marginBottom: 12 }}>{label} — {leaves.length} leaves</h3>
        {leaves.map((l, i) => {
          const c = LEAVE_COLORS[l.leaveType] || { bg: "#f3f4f6", text: "#374151", label: l.leaveType };
          return (
            <div key={l.id} style={{ display: "flex", alignItems: "center", gap: 8, padding: "9px 0", borderBottom: "1px solid #f3f4f6", fontSize: 13 }}>
              <div style={{ width: 26, height: 26, borderRadius: "50%", background: AV_COLORS[i % AV_COLORS.length], display: "flex", alignItems: "center", justifyContent: "center", fontSize: 9, fontWeight: 700, color: "#fff" }}>{ini(l.employee?.name)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: 500, color: "#111827" }}>{l.employee?.name || "—"}</div>
                <div style={{ fontSize: 11, color: "#9ca3af" }}>{l.employee?.department || "—"}</div>
              </div>
              <span style={{ background: c.bg, color: c.text, fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 20 }}>{c.label || l.leaveType}</span>
            </div>
          );
        })}
        <button onClick={onClose} style={{ padding: "8px 16px", background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 8, fontSize: 12, fontWeight: 500, cursor: "pointer", marginTop: 14 }}>Close</button>
      </div>
    </div>
  );
}

export default function LeaveCalendar() {
  const today = new Date();
  const [year,         setYear      ] = useState(today.getFullYear());
  const [month,        setMonth     ] = useState(today.getMonth());
  const [deptF,        setDeptF     ] = useState("");
  const [typeF,        setTypeF     ] = useState("");
  const [selectedDate, setSelected  ] = useState(null);
  const [moreDate,     setMoreDate  ] = useState(null);
  const [allLeaves,    setAllLeaves ] = useState([]);
  const [loading,      setLoading   ] = useState(true);
  const [refreshing,   setRefreshing] = useState(false);
  const [countdown,    setCountdown ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,  setLastUpdated] = useState(null);
  const [departments,  setDepts     ] = useState([]);

  const autoRef      = useRef(null);
  const countdownRef = useRef(null);

  const fetchLeaves = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else        setLoading(true);
    try {
      const r = await fetch(`${API_BASE_URL}/leaves`);
      const data = r.ok ? await r.json() : [];
      const approved = data.filter(l => (l.status || "").toUpperCase() === "APPROVED");
      setAllLeaves(approved);
      const depts = [...new Set(approved.map(l => l.employee?.department).filter(Boolean))].sort();
      setDepts(depts);
      setLastUpdated(new Date());
    } catch (_) {}
    finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(REFRESH_INTERVAL);
    }
  }, []);

  useEffect(() => { fetchLeaves(false); }, [fetchLeaves]);

  useEffect(() => {
    autoRef.current = setInterval(() => fetchLeaves(true), REFRESH_INTERVAL * 1000);
    return () => clearInterval(autoRef.current);
  }, [fetchLeaves]);

  useEffect(() => {
    countdownRef.current = setInterval(() => setCountdown(c => c <= 1 ? REFRESH_INTERVAL : c - 1), 1000);
    return () => clearInterval(countdownRef.current);
  }, []);

  const handleManualRefresh = () => {
    clearInterval(autoRef.current);
    fetchLeaves(false);
    autoRef.current = setInterval(() => fetchLeaves(true), REFRESH_INTERVAL * 1000);
  };

  const changeMonth = (dir) => {
    let m = month + dir, y = year;
    if (m < 0)  { m = 11; y--; }
    if (m > 11) { m = 0;  y++; }
    setMonth(m); setYear(y);
  };

  const getLeavesForDate = (dateStr) =>
    allLeaves.filter(l => {
      if (!l.fromDate || !l.toDate) return false;
      return dateRange(l.fromDate, l.toDate).includes(dateStr) &&
             (!deptF || l.employee?.department === deptF) &&
             (!typeF || l.leaveType === typeF);
    });

  const firstDay  = new Date(year, month, 1);
  const lastDay   = new Date(year, month + 1, 0);
  const startDow  = firstDay.getDay();
  const totalDays = lastDay.getDate();
  const prevLast  = new Date(year, month, 0).getDate();

  const cells = [];
  for (let i = startDow - 1; i >= 0; i--)
    cells.push({ day: prevLast - i, isCurrentMonth: false, dateStr: null });
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
    const isToday = today.getFullYear() === year && today.getMonth() === month && today.getDate() === d;
    cells.push({ day: d, isCurrentMonth: true, dateStr, isToday, leaves: getLeavesForDate(dateStr) });
  }
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++)
    cells.push({ day: d, isCurrentMonth: false, dateStr: null });

  const selectedLeaves = selectedDate ? getLeavesForDate(selectedDate) : [];
  const moreLeaves     = moreDate     ? getLeavesForDate(moreDate)     : [];
  const progress       = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  return (
    <div style={S.page}>
      <div style={{ marginBottom: 16, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: "#111827" }}>Leave Calendar</h1>
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>Visual overview of all approved employee leaves across the month</p>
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

      <div style={S.topBar}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button style={S.navBtn} onClick={() => changeMonth(-1)}>← Prev</button>
          <span style={S.monthTitle}>{MONTHS[month]} {year}</span>
          <button style={S.navBtn} onClick={() => changeMonth(1)}>Next →</button>
        </div>
        <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
          <select style={S.fsel} value={deptF} onChange={e => setDeptF(e.target.value)}>
            <option value="">All Departments</option>
            {departments.map(d => <option key={d}>{d}</option>)}
          </select>
          <select style={S.fsel} value={typeF} onChange={e => setTypeF(e.target.value)}>
            <option value="">All Leave Types</option>
            {Object.entries(LEAVE_COLORS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
          <button style={S.todayBtn} onClick={() => { setYear(today.getFullYear()); setMonth(today.getMonth()); }}>Today</button>
        </div>
      </div>

      <div style={{ display: "flex", gap: 14, alignItems: "center", marginBottom: 14, flexWrap: "wrap" }}>
        <span style={{ fontSize: 12, fontWeight: 600, color: "#6b7280" }}>Legend:</span>
        {Object.entries(LEAVE_COLORS).map(([k, c]) => (
          <div key={k} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#374151" }}>
            <div style={{ width: 10, height: 10, borderRadius: 3, background: c.bg, flexShrink: 0 }} />{c.label}
          </div>
        ))}
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12, color: "#374151" }}>
          <div style={{ width: 10, height: 10, borderRadius: "50%", background: "#ef4444", flexShrink: 0 }} />Conflict
        </div>
      </div>

      {loading ? (
        <div style={{ ...S.calCard, padding: 48, textAlign: "center", color: "#9ca3af", fontSize: 13 }}>Loading calendar...</div>
      ) : (
        <div style={{ ...S.calCard, opacity: refreshing ? 0.7 : 1, transition: "opacity .3s" }}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)", background: "#f9fafb", borderBottom: "1px solid #f0f1f3" }}>
            {DAYS.map(d => <div key={d} style={S.dayHdr}>{d}</div>)}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(7,1fr)" }}>
            {cells.map((cell, i) => (
              <CalCell key={i} day={cell.day} dateStr={cell.dateStr} isCurrentMonth={cell.isCurrentMonth} isToday={cell.isToday} leaves={cell.leaves || []} onSelect={setSelected} onMore={setMoreDate} />
            ))}
          </div>
        </div>
      )}

      <DetailPanel dateStr={selectedDate} leaves={selectedLeaves} />
      <MoreModal dateStr={moreDate} leaves={moreLeaves} onClose={() => setMoreDate(null)} />
    </div>
  );
}