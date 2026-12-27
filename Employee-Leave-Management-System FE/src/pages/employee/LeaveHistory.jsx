import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API_BASE_URL } from "../../api/config";

const REFRESH_INTERVAL = 60;

const statusBadge = (s) => ({
  fontSize: 10, fontWeight: 600, padding: "3px 10px", borderRadius: 20, display: "inline-block",
  ...(s === "APPROVED" ? { background: "#dcfce7", color: "#16a34a" }
    : s === "PENDING"  ? { background: "#fef9c3", color: "#854d0e" }
    : { background: "#fee2e2", color: "#dc2626" }),
});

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

function DetailModal({ leave, onClose }) {
  if (!leave) return null;
  const status = leave.status;
  const colors = {
    APPROVED: { bg:"#dcfce7", color:"#16a34a", border:"#bbf7d0", icon:"✓" },
    PENDING:  { bg:"#fef9c3", color:"#854d0e", border:"#fde047", icon:"⏳" },
    REJECTED: { bg:"#fee2e2", color:"#dc2626", border:"#fecaca", icon:"✕" },
  };
  const m = colors[status] || colors.PENDING;
  const appliedOn = leave.appliedOn || leave.createdAt?.split("T")[0] || "—";
  const days = leave.numberOfDays || leave.days || "—";
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={onClose}>
      <div style={{ background:"#fff", borderRadius:16, width:"100%", maxWidth:480, boxShadow:"0 20px 60px rgba(0,0,0,.18)", overflow:"hidden" }} onClick={e=>e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Leave Details</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280" }}>✕</button>
        </div>
        <div style={{ padding:"12px 22px", background:m.bg, borderBottom:`1px solid ${m.border}`, display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:18 }}>{m.icon}</span>
          <div style={{ fontSize:13, fontWeight:600, color:m.color }}>Leave {status} · Applied on {appliedOn}</div>
        </div>
        <div style={{ padding:"16px 22px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, borderBottom:"1px solid #f3f4f6" }}>
          {[["LEAVE TYPE",leave.leaveType||leave.type||"—"],["DAYS",`${days} day${days>1?"s":""}`],["FROM DATE",leave.startDate||leave.from||"—"],["TO DATE",leave.endDate||leave.to||"—"],["DOCUMENT",leave.documentPath?"Uploaded":"Not uploaded"],["STATUS",status]].map(([l,v])=>(
            <div key={l} style={{ background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>
              <div style={{ fontSize:10, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:3 }}>{l}</div>
              <div style={{ fontSize:12, fontWeight:500, color:"#111827" }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ padding:"14px 22px", borderBottom:"1px solid #f3f4f6" }}>
          <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>REASON</div>
          <div style={{ fontSize:13, color:"#374151", lineHeight:1.6, background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>{leave.reason||"—"}</div>
        </div>
        {leave.adminComment && (
          <div style={{ padding:"14px 22px", borderBottom:"1px solid #f3f4f6" }}>
            <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>
              {status==="REJECTED"?"REJECTION REASON (ADMIN)":"ADMIN COMMENT"}
            </div>
            <div style={{ fontSize:13, color:status==="REJECTED"?"#991b1b":"#374151", background:status==="REJECTED"?"#fef2f2":"#f9fafb", border:`1px solid ${status==="REJECTED"?"#fecaca":"#f3f4f6"}`, borderRadius:9, padding:"10px 12px", lineHeight:1.6 }}>
              {leave.adminComment}
            </div>
          </div>
        )}
        <div style={{ padding:"14px 22px", display:"flex", justifyContent:"flex-end" }}>
          <button onClick={onClose} style={{ padding:"8px 20px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:9, fontSize:13, fontWeight:500, cursor:"pointer" }}>Close</button>
        </div>
      </div>
    </div>
  );
}

export default function LeaveHistory() {
  const navigate = useNavigate();

  const [history,    setHistory   ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [countdown,  setCountdown ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,setLastUpdated] = useState(null);
  const [error,      setError     ] = useState("");
  const [search,     setSearch    ] = useState("");
  const [typeF,      setTypeF     ] = useState("");
  const [statusF,    setStatusF   ] = useState("");
  const [yearF,      setYearF     ] = useState("");
  const [viewLeave,  setViewLeave ] = useState(null);

  const employee   = JSON.parse(localStorage.getItem("employee") || "{}");
  const employeeId = employee.id;

  const autoRef      = useRef(null);
  const countdownRef = useRef(null);

  const fetchLeaves = useCallback(async (silent = false) => {
    if (!employeeId) { setError("Not logged in. Please login again."); setLoading(false); return; }
    if (silent) setRefreshing(true);
    else        setLoading(true);
    setError("");
    try {
      const res = await fetch(`${API_BASE_URL}/leaves/employee/${employeeId}`);
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setHistory(data);
      setLastUpdated(new Date());
    } catch(err) {
      if (!silent) setError("Could not load leave history. Make sure the backend is running.");
    } finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(REFRESH_INTERVAL);
    }
  }, [employeeId]);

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

  const norm = (s) => (s || "").toUpperCase();
  const approved  = history.filter(l => norm(l.status) === "APPROVED").length;
  const rejected  = history.filter(l => norm(l.status) === "REJECTED").length;
  const totalDays = history.filter(l => norm(l.status) === "APPROVED").reduce((s, l) => s + (l.numberOfDays || l.days || 0), 0);
  const years = [...new Set(history.map(l => (l.appliedOn || l.createdAt || "").split(/[-T]/)[0]))].filter(Boolean).sort((a, b) => b - a);
  const types = [...new Set(history.map(l => l.leaveType || l.type).filter(Boolean))];

  const filtered = history.filter(l => {
    const lType   = (l.leaveType || l.type || "").toLowerCase();
    const lReason = (l.reason || "").toLowerCase();
    const lDate   = l.appliedOn || l.createdAt || "";
    return (!search  || lType.includes(search.toLowerCase()) || lReason.includes(search.toLowerCase())) &&
           (!typeF   || (l.leaveType || l.type) === typeF) &&
           (!statusF || norm(l.status) === norm(statusF)) &&
           (!yearF   || lDate.startsWith(yearF));
  });

  const progress = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  const S = {
    page: { background: "#f5f6fa", minHeight: "100vh", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
    th:   { fontSize: 11, fontWeight: 600, color: "#9ca3af", textAlign: "left", padding: "10px 14px", borderBottom: "1px solid #f3f4f6", background: "#f9fafb", letterSpacing: ".3px", whiteSpace: "nowrap" },
    td:   { fontSize: 12, color: "#374151", padding: "11px 14px", borderBottom: "1px solid #f9fafb", verticalAlign: "middle" },
    sel:  { padding: "8px 12px", border: "1.5px solid #e5e7eb", borderRadius: 9, fontSize: 13, color: "#111827", outline: "none", background: "#fff", cursor: "pointer" },
    inp:  { padding: "8px 12px", border: "1.5px solid #e5e7eb", borderRadius: 9, fontSize: 13, color: "#111827", outline: "none", flex: 1 },
  };

  return (
    <div style={S.page}>
      <div style={{ marginBottom: 22, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: "#111827" }}>Leave History</h1>
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>Complete record of all your leave requests</p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {lastUpdated && <span style={{ fontSize:11, color:"#9ca3af" }}>Updated {lastUpdated.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", second:"2-digit" })}</span>}
          <CountdownRing countdown={countdown} refreshing={refreshing} total={REFRESH_INTERVAL} onClick={handleManualRefresh}/>
          <button onClick={() => navigate("/employee/apply-leave")}
            style={{ padding: "9px 18px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}>
            <svg style={{ width: 14, height: 14, stroke: "#fff", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Apply Leave
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height:3, background:"#e5e7eb", borderRadius:2, marginBottom:20, overflow:"hidden" }}>
        <div style={{ height:"100%", background:"linear-gradient(90deg,#2563eb,#60a5fa)", borderRadius:2, width:`${progress}%`, transition:"width 1s linear" }}/>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 20 }}>
        {[
          { label:"Total Requests", value:history.length, bg:"#f3f4f6", color:"#374151" },
          { label:"Approved",       value:approved,        bg:"#dcfce7", color:"#16a34a" },
          { label:"Rejected",       value:rejected,        bg:"#fee2e2", color:"#dc2626" },
          { label:"Days Taken",     value:totalDays,       bg:"#eff6ff", color:"#2563eb" },
        ].map(s => (
          <div key={s.label} style={{ ...S.card, padding:"14px 16px", display:"flex", alignItems:"center", gap:12, opacity:refreshing?0.7:1, transition:"opacity .3s" }}>
            <div style={{ width:38, height:38, borderRadius:10, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ fontSize:17, fontWeight:700, color:s.color }}>{s.value}</span>
            </div>
            <div>
              <div style={{ fontSize:19, fontWeight:700, color:"#111827", lineHeight:1 }}>{s.value}</div>
              <div style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div style={{ ...S.card, padding:"14px 18px", marginBottom:16, display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
        <input style={S.inp} placeholder="Search by type or reason..." value={search} onChange={e => setSearch(e.target.value)} />
        <select style={S.sel} value={typeF} onChange={e => setTypeF(e.target.value)}>
          <option value="">All Types</option>
          {types.map(t => <option key={t}>{t}</option>)}
        </select>
        <select style={S.sel} value={statusF} onChange={e => setStatusF(e.target.value)}>
          <option value="">All Status</option>
          <option value="APPROVED">Approved</option>
          <option value="PENDING">Pending</option>
          <option value="REJECTED">Rejected</option>
        </select>
        <select style={S.sel} value={yearF} onChange={e => setYearF(e.target.value)}>
          <option value="">All Years</option>
          {years.map(y => <option key={y}>{y}</option>)}
        </select>
        <button onClick={() => { setSearch(""); setTypeF(""); setStatusF(""); setYearF(""); }}
          style={{ padding:"8px 14px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:9, fontSize:13, cursor:"pointer" }}>
          Reset
        </button>
      </div>

      <div style={{ ...S.card, overflow:"hidden" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", borderBottom:"1px solid #f3f4f6" }}>
          <span style={{ fontSize:13, fontWeight:600, color:"#111827" }}>All Leave Records</span>
          <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {history.length} records</span>
        </div>

        {loading ? (
          <div style={{ textAlign:"center", padding:48, color:"#9ca3af", fontSize:13 }}>Loading leave history...</div>
        ) : error ? (
          <div style={{ textAlign:"center", padding:48, color:"#dc2626", fontSize:13 }}>{error}</div>
        ) : (
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>{["#","Leave Type","Applied On","From","To","Days","Document","Status","Admin Comment","Action"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={10} style={{ textAlign:"center", color:"#d1d5db", fontSize:13, padding:48 }}>No records found</td></tr>
              ) : filtered.map((l, i) => {
                const appliedOn = l.appliedOn || (l.createdAt ? l.createdAt.split("T")[0] : "—");
                const days      = l.numberOfDays || l.days || 0;
                const lType     = l.leaveType || l.type || "—";
                const status    = (l.status || "PENDING").toUpperCase();
                return (
                  <tr key={l.id} style={{ opacity:refreshing?0.6:1, transition:"opacity .3s" }}
                    onMouseEnter={e => e.currentTarget.style.background = "#fafbff"}
                    onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                    <td style={{ ...S.td, color:"#9ca3af", fontSize:11 }}>{String(i+1).padStart(2,"0")}</td>
                    <td style={{ ...S.td, fontWeight:500, color:"#111827", maxWidth:160 }}>{lType}</td>
                    <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{appliedOn}</td>
                    <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.startDate||l.from||"—"}</td>
                    <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.endDate||l.to||"—"}</td>
                    <td style={S.td}>
                      <span style={{ fontSize:11, fontWeight:600, padding:"2px 7px", borderRadius:6, background:days>2?"#fef9c3":"#f3f4f6", color:days>2?"#854d0e":"#374151" }}>{days}d</span>
                    </td>
                    <td style={S.td}>
                      {l.documentPath ? <span style={{ fontSize:11, color:"#2563eb" }}>📎 Uploaded</span> : <span style={{ fontSize:11, color:"#d1d5db" }}>—</span>}
                    </td>
                    <td style={S.td}><span style={statusBadge(status)}>{status}</span></td>
                    <td style={{ ...S.td, maxWidth:160 }}>
                      {l.adminComment
                        ? <span style={{ fontSize:11, color:status==="REJECTED"?"#dc2626":"#6b7280", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", display:"block", maxWidth:150 }} title={l.adminComment}>{l.adminComment}</span>
                        : <span style={{ fontSize:11, color:"#d1d5db" }}>—</span>}
                    </td>
                    <td style={S.td}>
                      <button onClick={() => setViewLeave(l)}
                        style={{ padding:"4px 11px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:6, fontSize:11, fontWeight:600, cursor:"pointer" }}>
                        View
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      <DetailModal leave={viewLeave} onClose={() => setViewLeave(null)} />
    </div>
  );
}