import { useState, useEffect, useRef, useCallback } from "react";
import { getAllLeaves, approveLeave, rejectLeave } from "../../api/leaveApi";
import { getFileUrl } from "../../api/fileApi";

const REFRESH_INTERVAL = 30;
const AV_COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2"];
const DEPARTMENTS = ["Computer Science","AI & DS","Electronics","HR","Transport","Finance"];
const LEAVE_TYPES_DISPLAY = ["Casual Leave (CL)","Sick Leave (SL)","Study Leave (STL)","Leave Without Pay (LWP)","Earned Leave (EL)"];

const ini = (n) => n?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2) || "?";
const mapLeaveType = (t) => {
  const m = { CL:"Casual Leave (CL)", SL:"Sick Leave (SL)", EL:"Earned Leave (EL)", STL:"Study Leave (STL)", LWP:"Leave Without Pay (LWP)" };
  return m[(t||"").toUpperCase()] || t || "—";
};
const mapStatus = (s) => {
  if (!s) return "Pending";
  const m = { PENDING:"Pending", APPROVED:"Approved", REJECTED:"Rejected" };
  return m[s.toUpperCase()] || s;
};
const statusStyle = (s) => {
  const ns = mapStatus(s);
  return { fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:20, display:"inline-block",
    ...(ns==="Approved"?{background:"#dcfce7",color:"#16a34a"}:ns==="Pending"?{background:"#fef9c3",color:"#854d0e"}:{background:"#fee2e2",color:"#dc2626"}) };
};

const S = {
  page:       { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  conflict:   { background:"#fefce8", border:"1px solid #fde047", borderRadius:12, padding:"12px 16px", marginBottom:14, display:"flex", alignItems:"flex-start", gap:10 },
  filterCard: { background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"14px 18px", marginBottom:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  filterRow:  { display:"grid", gridTemplateColumns:"2fr 1fr 1fr 1fr auto", gap:10, alignItems:"center" },
  finp:       { padding:"8px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", width:"100%" },
  fsel:       { padding:"8px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer", width:"100%" },
  tcard:      { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  ttop:       { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", borderBottom:"1px solid #f3f4f6" },
  th:         { fontSize:11, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"9px 14px", borderBottom:"1px solid #f3f4f6", letterSpacing:".3px", background:"#f9fafb", whiteSpace:"nowrap" },
  td:         { fontSize:12, color:"#374151", padding:"10px 14px", borderBottom:"1px solid #f9fafb", verticalAlign:"middle" },
  empAv:      { width:28, height:28, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"#fff", flexShrink:0 },
  btnApprove: { padding:"4px 10px", background:"#dcfce7", color:"#16a34a", border:"1px solid #bbf7d0", borderRadius:6, fontSize:10, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:3 },
  btnReject:  { padding:"4px 10px", background:"#fee2e2", color:"#dc2626", border:"1px solid #fecaca", borderRadius:6, fontSize:10, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:3 },
  btnView:    { padding:"4px 10px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:6, fontSize:10, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:3 },
  overlay:    { position:"fixed", inset:0, background:"rgba(0,0,0,.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:16 },
  modal:      { background:"#fff", borderRadius:16, width:"100%", maxWidth:580, maxHeight:"90vh", overflowY:"auto", boxShadow:"0 20px 60px rgba(0,0,0,.2)" },
  smModal:    { background:"#fff", borderRadius:16, width:"100%", maxWidth:400, boxShadow:"0 20px 60px rgba(0,0,0,.2)" },
  bcn:        { padding:"8px 18px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  bca:        { padding:"8px 18px", background:"#16a34a", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  bcr:        { padding:"8px 18px", background:"#dc2626", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
};

function Toast({ show, message, type }) {
  return (
    <div style={{ position:"fixed", bottom:20, right:20, background:"#111827", color:"#fff", fontSize:12, fontWeight:500, padding:"10px 16px", borderRadius:10, zIndex:200, display:"flex", alignItems:"center", gap:8, opacity:show?1:0, transform:show?"translateY(0)":"translateY(6px)", transition:"all .3s", pointerEvents:"none" }}>
      <svg style={{ width:13, height:13, strokeWidth:2.5, fill:"none", strokeLinecap:"round", stroke:type==="ok"?"#4ade80":"#f87171" }} viewBox="0 0 24 24">
        {type==="ok"?<polyline points="20 6 9 17 4 12"/>:<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
      </svg>
      {message}
    </div>
  );
}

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

function RejectModal({ leave, onConfirm, onCancel }) {
  const [reason, setReason] = useState("");
  if (!leave) return null;
  return (
    <div style={S.overlay} onClick={onCancel}>
      <div style={S.smModal} onClick={e => e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Reject Leave Request</span>
          <button onClick={onCancel} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280" }}>✕</button>
        </div>
        <div style={{ padding:"14px 22px", background:"#fef2f2", borderBottom:"1px solid #fecaca" }}>
          <div style={{ fontSize:12, color:"#991b1b" }}>Rejecting <strong>{leave.employee?.name}</strong>'s {mapLeaveType(leave.leaveType)} ({leave.fromDate} → {leave.toDate})</div>
        </div>
        <div style={{ padding:"18px 22px" }}>
          <div style={{ fontSize:12, fontWeight:500, color:"#374151", marginBottom:8 }}>Reason for rejection <span style={{ color:"#dc2626" }}>*</span></div>
          <textarea value={reason} onChange={e => setReason(e.target.value)} placeholder="e.g. Insufficient leave balance, Critical project deadline..." rows={4}
            style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", resize:"vertical", boxSizing:"border-box", lineHeight:1.6 }}/>
          <div style={{ fontSize:11, color:"#9ca3af", marginTop:6 }}>This reason will be visible to the employee.</div>
        </div>
        <div style={{ padding:"0 22px 20px", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button style={S.bcn} onClick={onCancel}>Cancel</button>
          <button style={{ ...S.bcr, opacity:reason.trim()?1:0.5, cursor:reason.trim()?"pointer":"not-allowed" }}
            onClick={() => { if(reason.trim()) onConfirm(reason.trim()); }}>Confirm Rejection</button>
        </div>
      </div>
    </div>
  );
}

function LeaveDetailModal({ leave, onApprove, onRejectClick, onClose }) {
  if (!leave) return null;
  const empName  = leave.employee?.name || "—";
  const empEmail = leave.employee?.email || "—";
  const empDept  = leave.employee?.department || "—";
  const lt  = mapLeaveType(leave.leaveType);
  const ns  = mapStatus(leave.status);
  const isPending = ns === "Pending";
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Leave Request Details</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280" }}>✕</button>
        </div>
        <div style={{ padding:"16px 22px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:46, height:46, borderRadius:"50%", background:AV_COLORS[0], display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:700, color:"#fff" }}>{ini(empName)}</div>
            <div>
              <div style={{ fontSize:15, fontWeight:600, color:"#111827" }}>{empName}</div>
              <div style={{ fontSize:12, color:"#9ca3af", marginTop:1 }}>{empEmail} · {empDept}</div>
            </div>
          </div>
          <span style={statusStyle(leave.status)}>{ns}</span>
        </div>
        <div style={{ padding:"18px 22px" }}>
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
            {[["LEAVE TYPE",lt],["DURATION",`${leave.fromDate} → ${leave.toDate}`],["DAYS",`${leave.days} day${leave.days>1?"s":""}`],["STATUS",ns]].map(([l,v])=>(
              <div key={l} style={{ background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>
                <div style={{ fontSize:10, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:3 }}>{l}</div>
                <div style={{ fontSize:13, fontWeight:500, color:"#111827" }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginBottom:16 }}>
            <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", marginBottom:6 }}>REASON FROM EMPLOYEE</div>
            <div style={{ background:"#f9fafb", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#374151", lineHeight:1.6 }}>{leave.reason || "No reason provided"}</div>
          </div>
          {ns === "Rejected" && leave.adminComment && (
            <div style={{ marginBottom:16 }}>
              <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", marginBottom:6 }}>REJECTION REASON (ADMIN)</div>
              <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#991b1b", lineHeight:1.6 }}>{leave.adminComment}</div>
            </div>
          )}
          <div>
            <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", marginBottom:8 }}>SUPPORTING DOCUMENT</div>
            {leave.fileName ? (
              <div style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:10, padding:14, display:"flex", alignItems:"center", gap:12 }}>
                <div style={{ width:38, height:38, background:"#eff6ff", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                  <svg style={{ width:18, height:18, stroke:"#2563eb", strokeWidth:1.5, fill:"none" }} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                </div>
                <div style={{ flex:1 }}><div style={{ fontSize:13, fontWeight:500, color:"#111827" }}>{leave.fileName}</div></div>
                <button onClick={() => window.open(getFileUrl(leave.fileName), "_blank")} style={{ padding:"6px 14px", background:"#2563eb", color:"#fff", border:"none", borderRadius:7, fontSize:11, fontWeight:600, cursor:"pointer" }}>Open File</button>
              </div>
            ) : (
              <div style={{ background:"#f9fafb", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#9ca3af", textAlign:"center" }}>No document uploaded</div>
            )}
          </div>
        </div>
        <div style={{ padding:"14px 22px 20px", borderTop:"1px solid #f3f4f6", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button style={S.bcn} onClick={onClose}>Close</button>
          {isPending && <>
            <button style={S.bcr} onClick={onRejectClick}>✕ Reject Leave</button>
            <button style={S.bca} onClick={onApprove}>✓ Approve Leave</button>
          </>}
        </div>
      </div>
    </div>
  );
}

export default function ViewLeaves() {
  const [leaves,       setLeaves      ] = useState([]);
  const [loading,      setLoading     ] = useState(true);
  const [refreshing,   setRefreshing  ] = useState(false);
  const [countdown,    setCountdown   ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,  setLastUpdated ] = useState(null);
  const [search,       setSearch      ] = useState("");
  const [deptF,        setDeptF       ] = useState("");
  const [typeF,        setTypeF       ] = useState("");
  const [statusF,      setStatusF     ] = useState("");
  const [detailId,     setDetailId    ] = useState(null);
  const [rejectTarget, setRejectTarget] = useState(null);
  const [showConflict, setShowConflict] = useState(true);
  const [toast,        setToast       ] = useState({ show:false, message:"", type:"ok" });

  const autoRef      = useRef(null);
  const countdownRef = useRef(null);

  const showToast = (message, type="ok") => { setToast({ show:true, message, type }); setTimeout(() => setToast(t=>({...t,show:false})), 3000); };

  const fetchLeaves = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else        setLoading(true);
    try {
      const res = await getAllLeaves();
      setLeaves(res.data);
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

  const approve = async (id) => {
    const l = leaves.find(x => x.id===id);
    try {
      const res = await approveLeave(id, "");
      setLeaves(leaves.map(x => x.id===id ? res.data : x));
      setDetailId(null);
      showToast(`${l.employee?.name}'s leave approved`, "ok");
    } catch { showToast("Approve failed","err"); }
  };

  const openReject = (id) => { setDetailId(null); setRejectTarget(leaves.find(x => x.id===id)); };

  const confirmReject = async (reason) => {
    const l = rejectTarget;
    try {
      const res = await rejectLeave(l.id, reason);
      setLeaves(leaves.map(x => x.id===l.id ? res.data : x));
      setRejectTarget(null);
      showToast(`${l.employee?.name}'s leave rejected`, "err");
    } catch { showToast("Reject failed","err"); }
  };

  const total    = leaves.length;
  const pending  = leaves.filter(l => mapStatus(l.status) === "Pending").length;
  const approved = leaves.filter(l => mapStatus(l.status) === "Approved").length;
  const rejected = leaves.filter(l => mapStatus(l.status) === "Rejected").length;

  const handleStatClick = (status) => setStatusF(prev => prev === status ? "" : status);

  const filtered = leaves.filter(l => {
    const empName = l.employee?.name || "";
    const dept    = l.employee?.department || "";
    const lt      = mapLeaveType(l.leaveType);
    const ns      = mapStatus(l.status);
    return (!search  || empName.toLowerCase().includes(search.toLowerCase())) &&
           (!deptF   || dept === deptF) &&
           (!typeF   || lt === typeF) &&
           (!statusF || ns === statusF);
  });

  const conflicts = [];
  const dateMap   = {};
  leaves.filter(l => mapStatus(l.status) !== "Rejected").forEach(l => {
    const dept = l.employee?.department || "";
    const key  = `${dept}|${l.fromDate}`;
    dateMap[key] = dateMap[key] || [];
    dateMap[key].push(l);
  });
  Object.entries(dateMap).forEach(([key, arr]) => {
    if (arr.length >= 2) {
      const [dept, date] = key.split("|");
      conflicts.push(`Department ${dept} has ${arr.length} leave applications on ${date}`);
    }
  });

  const detailLeave = leaves.find(l => l.id === detailId) || null;
  const progress    = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  const statBoxes = [
    { label:"Total Requests", value:total,    bg:"#f3f4f6", color:"#374151", filter:""          },
    { label:"Pending",        value:pending,  bg:"#fef9c3", color:"#b45309", filter:"Pending"   },
    { label:"Approved",       value:approved, bg:"#dcfce7", color:"#16a34a", filter:"Approved"  },
    { label:"Rejected",       value:rejected, bg:"#fee2e2", color:"#dc2626", filter:"Rejected"  },
  ];

  if (loading) return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh", fontSize:14, color:"#9ca3af" }}>Loading leave requests...</div>;

  return (
    <div style={S.page}>
      <div style={{ marginBottom:16, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>View Leaves</h1>
          <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Review, approve or reject employee leave requests</p>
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

      {showConflict && conflicts.length > 0 && (
        <div style={S.conflict}>
          <svg style={{ width:16, height:16, stroke:"#ca8a04", strokeWidth:2, fill:"none", strokeLinecap:"round", flexShrink:0 }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div style={{ flex:1 }}>
            <div style={{ fontSize:12, fontWeight:600, color:"#854d0e", marginBottom:4 }}>Department Leave Conflict Detected</div>
            {conflicts.map((c,i) => <div key={i} style={{ fontSize:12, color:"#713f12", lineHeight:1.7 }}>• {c}</div>)}
          </div>
          <button onClick={() => setShowConflict(false)} style={{ background:"none", border:"none", cursor:"pointer", color:"#ca8a04", fontSize:16 }}>✕</button>
        </div>
      )}

      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:14 }}>
        {statBoxes.map(s => {
          const isActive = statusF === s.filter && s.filter !== "";
          return (
            <div key={s.label} onClick={() => handleStatClick(s.filter)}
              style={{ background:"#fff", border:isActive?`2px solid ${s.color}`:"1px solid #e5e7eb", borderRadius:12, padding:"13px 15px", display:"flex", alignItems:"center", gap:10, boxShadow:isActive?`0 0 0 3px ${s.bg}`:"0 1px 3px rgba(0,0,0,.04)", cursor:s.filter?"pointer":"default", transition:"all .15s", opacity:refreshing?0.7:1 }}>
              <div style={{ width:36, height:36, borderRadius:9, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ fontSize:17, fontWeight:700, color:s.color }}>{s.value}</span>
              </div>
              <div>
                <div style={{ fontSize:18, fontWeight:700, color:"#111827", lineHeight:1 }}>{s.value}</div>
                <div style={{ fontSize:11, color:isActive?s.color:"#9ca3af", marginTop:2, fontWeight:isActive?600:400 }}>
                  {s.label}{isActive?" ✓":""}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {statusF && (
        <div style={{ background:"#eff6ff", border:"1px solid #bfdbfe", borderRadius:9, padding:"8px 14px", marginBottom:12, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:12, color:"#2563eb" }}>Showing <strong>{statusF}</strong> leaves only</span>
          <button onClick={() => setStatusF("")} style={{ background:"none", border:"none", cursor:"pointer", color:"#2563eb", fontSize:12, fontWeight:600 }}>Clear filter ✕</button>
        </div>
      )}

      <div style={S.filterCard}>
        <div style={{ fontSize:11, fontWeight:600, color:"#6b7280", marginBottom:10 }}>FILTER REQUESTS</div>
        <div style={S.filterRow}>
          <input style={S.finp} placeholder="Search by employee name..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <select style={S.fsel} value={deptF} onChange={e=>setDeptF(e.target.value)}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
          </select>
          <select style={S.fsel} value={typeF} onChange={e=>setTypeF(e.target.value)}>
            <option value="">All Leave Types</option>
            {LEAVE_TYPES_DISPLAY.map(t=><option key={t}>{t}</option>)}
          </select>
          <select style={S.fsel} value={statusF} onChange={e=>setStatusF(e.target.value)}>
            <option value="">All Status</option>
            <option>Pending</option><option>Approved</option><option>Rejected</option>
          </select>
          <button onClick={() => { setSearch(""); setDeptF(""); setTypeF(""); setStatusF(""); }}
            style={{ padding:"8px 12px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:9, fontSize:13, cursor:"pointer" }}>Reset</button>
        </div>
      </div>

      <div style={S.tcard}>
        <div style={S.ttop}>
          <span style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{statusF?`${statusF} Leave Requests`:"All Leave Requests"}</span>
          <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {total} requests</span>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["#","Employee","Department","Leave Type","From","To","Days","File","Status","Actions"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {filtered.length===0?(
              <tr><td colSpan={10} style={{ textAlign:"center", color:"#d1d5db", fontSize:13, padding:36 }}>No leave requests found</td></tr>
            ):filtered.map((l,i)=>{
              const col     = AV_COLORS[i % AV_COLORS.length];
              const empName = l.employee?.name || "—";
              const dept    = l.employee?.department || "—";
              const lt      = mapLeaveType(l.leaveType);
              const ns      = mapStatus(l.status);
              return (
                <tr key={l.id} style={{ opacity:refreshing?0.6:1, transition:"opacity .3s" }}
                  onMouseEnter={e=>e.currentTarget.style.background="#fafbff"}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{ ...S.td, color:"#9ca3af", fontSize:11 }}>{String(i+1).padStart(2,"0")}</td>
                  <td style={{ ...S.td, cursor:"pointer" }} onClick={()=>setDetailId(l.id)}>
                    <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                      <div style={{ ...S.empAv, background:col }}>{ini(empName)}</div>
                      <div>
                        <div style={{ fontWeight:500, color:"#2563eb", fontSize:12, textDecoration:"underline", textDecorationColor:"#bfdbfe" }}>{empName}</div>
                        <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>{dept}</div>
                      </div>
                    </div>
                  </td>
                  <td style={S.td}><span style={{ background:"#f3f4f6", color:"#374151", fontSize:10, fontWeight:500, padding:"2px 7px", borderRadius:5 }}>{dept}</span></td>
                  <td style={{ ...S.td, fontSize:12 }}>{lt}</td>
                  <td style={{ ...S.td, color:"#6b7280", fontSize:11, whiteSpace:"nowrap" }}>{l.fromDate || "—"}</td>
                  <td style={{ ...S.td, color:"#6b7280", fontSize:11, whiteSpace:"nowrap" }}>{l.toDate   || "—"}</td>
                  <td style={S.td}>
                    <span style={{ fontSize:11, fontWeight:600, padding:"2px 7px", borderRadius:6, display:"inline-block", ...(l.days>2?{background:"#fef9c3",color:"#854d0e"}:{background:"#f3f4f6",color:"#374151"}) }}>{l.days||"?"}d</span>
                  </td>
                  <td style={S.td}>
                    {l.fileName
                      ? <span style={{ fontSize:10, color:"#2563eb", cursor:"pointer" }} onClick={() => window.open(getFileUrl(l.fileName), "_blank")}>📎 Open</span>
                      : <span style={{ fontSize:11, color:"#d1d5db" }}>—</span>}
                  </td>
                  <td style={S.td}>
                    <div>
                      <span style={statusStyle(l.status)}>{ns}</span>
                      {ns==="Rejected" && l.adminComment && (
                        <div style={{ fontSize:10, color:"#9ca3af", marginTop:3, maxWidth:120, overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap" }} title={l.adminComment}>↳ {l.adminComment}</div>
                      )}
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{ display:"flex", gap:4, alignItems:"center" }}>
                      <button style={S.btnView} onClick={()=>setDetailId(l.id)}>View</button>
                      {ns==="Pending" && <>
                        <button style={S.btnApprove} onClick={()=>approve(l.id)}>✓ Approve</button>
                        <button style={S.btnReject}  onClick={()=>openReject(l.id)}>✕ Reject</button>
                      </>}
                      {ns!=="Pending" && <span style={{ fontSize:11, color:"#9ca3af", fontStyle:"italic" }}>{ns}</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <LeaveDetailModal leave={detailLeave} onApprove={()=>approve(detailId)} onRejectClick={()=>openReject(detailId)} onClose={()=>setDetailId(null)}/>
      <RejectModal leave={rejectTarget} onConfirm={confirmReject} onCancel={()=>setRejectTarget(null)}/>
      <Toast show={toast.show} message={toast.message} type={toast.type}/>
    </div>
  );
}