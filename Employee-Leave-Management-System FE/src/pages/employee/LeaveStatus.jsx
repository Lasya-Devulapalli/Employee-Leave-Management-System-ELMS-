import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getMyLeaves, cancelLeave } from "../../api/leaveApi";
import { getFileUrl } from "../../api/fileApi";

const REFRESH_INTERVAL = 30;
const today = new Date();

const isWithin30Days = (dateStr) => {
  if (!dateStr) return false;
  const d = new Date(dateStr);
  return (today - d) / (1000 * 60 * 60 * 24) <= 30;
};

const mapLeaveType = (t) => {
  const m = { CL:"Casual Leave (CL)", SL:"Sick Leave (SL)", EL:"Earned Leave (EL)", STL:"Study Leave (STL)", LWP:"Leave Without Pay (LWP)" };
  return m[t] || t;
};
const mapStatus = (s) => {
  if (!s) return "Pending";
  return { PENDING:"Pending", APPROVED:"Approved", REJECTED:"Rejected" }[s.toUpperCase()] || s;
};
const statusColors = {
  Pending:  { bg:"#fef9c3", color:"#854d0e", border:"#fde047", icon:"⏳", bar:"#f59e0b" },
  Approved: { bg:"#dcfce7", color:"#16a34a", border:"#bbf7d0", icon:"✓",  bar:"#16a34a" },
  Rejected: { bg:"#fee2e2", color:"#dc2626", border:"#fecaca", icon:"✕",  bar:"#dc2626" },
};
const statusBadge = (s) => {
  const ns = mapStatus(s);
  return { fontSize:10, fontWeight:600, padding:"3px 10px", borderRadius:20, display:"inline-block",
    background:statusColors[ns]?.bg, color:statusColors[ns]?.color };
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

function DetailModal({ leave, onClose }) {
  if (!leave) return null;
  const ns = mapStatus(leave.status);
  const m  = statusColors[ns];
  const lt = mapLeaveType(leave.leaveType);
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={onClose}>
      <div style={{ background:"#fff", borderRadius:16, width:"100%", maxWidth:480, boxShadow:"0 20px 60px rgba(0,0,0,.18)", overflow:"hidden" }} onClick={e=>e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Leave Request Details</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
        <div style={{ padding:"12px 22px", background:m.bg, borderBottom:`1px solid ${m.border}`, display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:18 }}>{m.icon}</span>
          <div style={{ fontSize:13, fontWeight:600, color:m.color }}>Leave {ns} · Applied on {leave.appliedOn?.split("T")[0] || "—"}</div>
        </div>
        <div style={{ padding:"16px 22px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, borderBottom:"1px solid #f3f4f6" }}>
          {[["LEAVE TYPE",lt],["DAYS",`${leave.days} day${leave.days>1?"s":""}`],["FROM DATE",leave.fromDate],["TO DATE",leave.toDate],["STATUS",ns]].map(([l,v])=>(
            <div key={l} style={{ background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>
              <div style={{ fontSize:10, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:3 }}>{l}</div>
              <div style={{ fontSize:12, fontWeight:500, color:"#111827" }}>{v}</div>
            </div>
          ))}
        </div>
        <div style={{ padding:"14px 22px", borderBottom:"1px solid #f3f4f6" }}>
          <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>REASON</div>
          <div style={{ fontSize:13, color:"#374151", lineHeight:1.6, background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>{leave.reason}</div>
        </div>
        {leave.adminComment && (
          <div style={{ padding:"14px 22px", borderBottom:"1px solid #f3f4f6" }}>
            <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>{ns==="Rejected"?"REJECTION REASON (ADMIN)":"ADMIN COMMENT"}</div>
            <div style={{ fontSize:13, color:ns==="Rejected"?"#991b1b":"#374151", background:ns==="Rejected"?"#fef2f2":"#f9fafb", border:`1px solid ${ns==="Rejected"?"#fecaca":"#f3f4f6"}`, borderRadius:9, padding:"10px 12px", lineHeight:1.6 }}>{leave.adminComment}</div>
          </div>
        )}
        <div style={{ padding:"14px 22px", borderBottom:"1px solid #f3f4f6" }}>
          <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:8 }}>SUPPORTING DOCUMENT</div>
          {leave.fileName ? (
            <div style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:10, padding:"12px 14px", display:"flex", alignItems:"center", gap:12 }}>
              <div style={{ width:36, height:36, background:"#eff6ff", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <svg style={{ width:18, height:18, stroke:"#2563eb", strokeWidth:1.5, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:12, fontWeight:500, color:"#111827" }}>{leave.fileName}</div>
                <div style={{ fontSize:11, color:"#9ca3af" }}>Uploaded document</div>
              </div>
              <button onClick={() => window.open(getFileUrl(leave.fileName), "_blank")}
                style={{ padding:"6px 14px", background:"#2563eb", color:"#fff", border:"none", borderRadius:7, fontSize:11, fontWeight:600, cursor:"pointer", flexShrink:0 }}>
                Open File
              </button>
            </div>
          ) : (
            <div style={{ background:"#f9fafb", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#9ca3af", textAlign:"center" }}>No document uploaded</div>
          )}
        </div>
        <div style={{ padding:"14px 22px", display:"flex", justifyContent:"flex-end" }}>
          <button onClick={onClose} style={{ padding:"8px 20px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:9, fontSize:13, fontWeight:500, cursor:"pointer" }}>Close</button>
        </div>
      </div>
    </div>
  );
}

function CancelModal({ leave, onConfirm, onCancel }) {
  if (!leave) return null;
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={onCancel}>
      <div style={{ background:"#fff", borderRadius:16, maxWidth:360, width:"100%", boxShadow:"0 20px 60px rgba(0,0,0,.18)" }} onClick={e=>e.stopPropagation()}>
        <div style={{ padding:"22px 22px 0" }}>
          <div style={{ width:44, height:44, background:"#fef9c3", borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12, fontSize:20 }}>⚠️</div>
          <h3 style={{ fontSize:15, fontWeight:600, color:"#111827", marginBottom:6 }}>Cancel Leave Request?</h3>
          <p style={{ fontSize:13, color:"#6b7280", lineHeight:1.6, marginBottom:20 }}>
            Are you sure you want to cancel your <strong style={{ color:"#111827" }}>{mapLeaveType(leave.leaveType)}</strong> request ({leave.fromDate} → {leave.toDate})?
          </p>
        </div>
        <div style={{ padding:"0 22px 22px", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button onClick={onCancel} style={{ padding:"8px 16px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" }}>Keep Request</button>
          <button onClick={onConfirm} style={{ padding:"8px 16px", background:"#dc2626", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" }}>Yes, Cancel</button>
        </div>
      </div>
    </div>
  );
}

function LeaveCard({ leave, onView, onCancel, refreshing }) {
  const ns = mapStatus(leave.status);
  const m  = statusColors[ns];
  const lt = mapLeaveType(leave.leaveType);
  return (
    <div style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"16px 18px", display:"flex", alignItems:"center", gap:14, position:"relative", overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,.04)", opacity:refreshing?0.6:1, transition:"opacity .3s" }}>
      <div style={{ position:"absolute", left:0, top:0, bottom:0, width:4, background:m.bar, borderRadius:"4px 0 0 4px" }}/>
      <div style={{ marginLeft:6 }}/>
      <div style={{ width:40, height:40, borderRadius:10, background:m.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:16, flexShrink:0 }}>{m.icon}</div>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontSize:13, fontWeight:500, color:"#111827" }}>{lt}</div>
        <div style={{ fontSize:11, color:"#9ca3af", marginTop:2 }}>
          {leave.fromDate} → {leave.toDate} · {leave.days} day{leave.days>1?"s":""} · Applied {leave.appliedOn?.split("T")[0] || "—"}
        </div>
        {ns==="Rejected" && leave.adminComment && <div style={{ fontSize:11, color:"#dc2626", marginTop:4 }}>↳ {leave.adminComment}</div>}
        {ns==="Approved" && leave.adminComment && <div style={{ fontSize:11, color:"#16a34a", marginTop:4 }}>↳ {leave.adminComment}</div>}
        {leave.fileName && (
          <div style={{ fontSize:11, color:"#2563eb", marginTop:4, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:4 }}
            onClick={() => window.open(getFileUrl(leave.fileName), "_blank")}>
            📎 {leave.fileName}
          </div>
        )}
      </div>
      <div style={{ display:"flex", flexDirection:"column", alignItems:"flex-end", gap:6, flexShrink:0 }}>
        <span style={statusBadge(leave.status)}>{ns}</span>
        <div style={{ display:"flex", gap:5 }}>
          {ns==="Pending" && (
            <button onClick={()=>onCancel(leave)}
              style={{ padding:"4px 10px", background:"#fff5f5", color:"#dc2626", border:"1px solid #fecaca", borderRadius:6, fontSize:10, fontWeight:600, cursor:"pointer" }}>
              Cancel
            </button>
          )}
          <button onClick={()=>onView(leave)}
            style={{ padding:"4px 10px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:6, fontSize:10, fontWeight:600, cursor:"pointer" }}>
            View
          </button>
        </div>
      </div>
    </div>
  );
}

function Toast({ show, message, type }) {
  return (
    <div style={{ position:"fixed", bottom:20, right:20, background:"#111827", color:"#fff", fontSize:12, fontWeight:500, padding:"10px 16px", borderRadius:10, zIndex:300, display:"flex", alignItems:"center", gap:8, opacity:show?1:0, transform:show?"translateY(0)":"translateY(6px)", transition:"all .3s", pointerEvents:"none" }}>
      <svg style={{ width:13, height:13, strokeWidth:2.5, fill:"none", strokeLinecap:"round", stroke:type==="ok"?"#4ade80":"#f87171" }} viewBox="0 0 24 24">
        {type==="ok"?<polyline points="20 6 9 17 4 12"/>:<><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
      </svg>
      {message}
    </div>
  );
}

export default function LeaveStatus() {
  const navigate   = useNavigate();
  const { user }   = useAuth();

  const [leaves,       setLeaves      ] = useState([]);
  const [loading,      setLoading     ] = useState(true);
  const [refreshing,   setRefreshing  ] = useState(false);
  const [countdown,    setCountdown   ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,  setLastUpdated ] = useState(null);
  const [viewLeave,    setViewLeave   ] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [toast,        setToast       ] = useState({ show:false, message:"", type:"ok" });

  const autoRef      = useRef(null);
  const countdownRef = useRef(null);

  const showToast = (msg, type="ok") => {
    setToast({ show:true, message:msg, type });
    setTimeout(() => setToast(t=>({...t,show:false})), 3000);
  };

  const fetchLeaves = useCallback(async (silent = false) => {
    if (!user?.id) { setLoading(false); return; }
    if (silent) setRefreshing(true);
    else        setLoading(true);
    try {
      const res = await getMyLeaves(user.id);
      setLeaves(res.data);
      setLastUpdated(new Date());
    } catch(err) { console.error(err); }
    finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(REFRESH_INTERVAL);
    }
  }, [user]);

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

  const handleCancel = async () => {
    try {
      await cancelLeave(cancelTarget.id);
      setLeaves(l => l.filter(x => x.id !== cancelTarget.id));
      showToast("Leave request cancelled", "err");
      setCancelTarget(null);
    } catch(err) {
      showToast("Failed to cancel leave", "err");
      setCancelTarget(null);
    }
  };

  const pending  = leaves.filter(l => mapStatus(l.status) === "Pending");
  const recent   = leaves.filter(l => mapStatus(l.status) !== "Pending" && isWithin30Days(l.appliedOn));

  const pendingCount  = pending.length;
  const approvedCount = leaves.filter(l=>mapStatus(l.status)==="Approved"&&isWithin30Days(l.appliedOn)).length;
  const rejectedCount = leaves.filter(l=>mapStatus(l.status)==="Rejected"&&isWithin30Days(l.appliedOn)).length;
  const progress      = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  const S = {
    page: { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card: { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
    sec:  { fontSize:13, fontWeight:600, color:"#111827", marginBottom:12 },
  };

  if (loading) return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh", fontSize:14, color:"#9ca3af" }}>Loading leave status...</div>;

  return (
    <div style={S.page}>
      <div style={{ marginBottom:22, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>Leave Status</h1>
          <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Track active requests and last 30 days activity</p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {lastUpdated && <span style={{ fontSize:11, color:"#9ca3af" }}>Updated {lastUpdated.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", second:"2-digit" })}</span>}
          <CountdownRing countdown={countdown} refreshing={refreshing} total={REFRESH_INTERVAL} onClick={handleManualRefresh}/>
          <button onClick={()=>navigate("/employee/apply-leave")}
            style={{ padding:"9px 18px", background:"#2563eb", color:"#fff", border:"none", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:7 }}>
            <svg style={{ width:14, height:14, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Apply Leave
          </button>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height:3, background:"#e5e7eb", borderRadius:2, marginBottom:20, overflow:"hidden" }}>
        <div style={{ height:"100%", background:"linear-gradient(90deg,#2563eb,#60a5fa)", borderRadius:2, width:`${progress}%`, transition:"width 1s linear" }}/>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:20 }}>
        {[
          { label:"Pending Approval",   value:pendingCount,  bg:"#fef9c3", color:"#b45309" },
          { label:"Approved (30 days)", value:approvedCount, bg:"#dcfce7", color:"#16a34a" },
          { label:"Rejected (30 days)", value:rejectedCount, bg:"#fee2e2", color:"#dc2626" },
        ].map(s=>(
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

      {pendingCount > 0 && (
        <div style={{ background:"#fef9c3", border:"1px solid #fde047", borderRadius:10, padding:"11px 16px", marginBottom:20, display:"flex", alignItems:"center", gap:10 }}>
          <svg style={{ width:14, height:14, stroke:"#b45309", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round", flexShrink:0 }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <span style={{ fontSize:12, color:"#854d0e" }}>
            You have <strong>{pendingCount}</strong> pending leave request{pendingCount>1?"s":""} awaiting admin approval.
          </span>
        </div>
      )}

      <div style={{ marginBottom:24 }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <span style={S.sec}>Pending Requests
            <span style={{ marginLeft:8, background:"#fef9c3", color:"#854d0e", fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:20 }}>{pendingCount}</span>
          </span>
        </div>
        {pending.length === 0 ? (
          <div style={{ ...S.card, padding:"32px", textAlign:"center", color:"#9ca3af", fontSize:13 }}>
            <div style={{ fontSize:28, marginBottom:8 }}>🎉</div>
            No pending requests — you're all clear!
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {pending.map(l => <LeaveCard key={l.id} leave={l} onView={setViewLeave} onCancel={setCancelTarget} refreshing={refreshing}/>)}
          </div>
        )}
      </div>

      <div>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
          <span style={S.sec}>Recent Activity (last 30 days)</span>
          <span onClick={()=>navigate("/employee/leave-history")} style={{ fontSize:12, color:"#2563eb", cursor:"pointer", fontWeight:500 }}>View full history →</span>
        </div>
        {recent.length === 0 ? (
          <div style={{ ...S.card, padding:"32px", textAlign:"center", color:"#9ca3af", fontSize:13 }}>No recent activity in the last 30 days</div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {recent.map(l => <LeaveCard key={l.id} leave={l} onView={setViewLeave} onCancel={setCancelTarget} refreshing={refreshing}/>)}
          </div>
        )}
      </div>

      <DetailModal leave={viewLeave} onClose={()=>setViewLeave(null)}/>
      <CancelModal leave={cancelTarget} onConfirm={handleCancel} onCancel={()=>setCancelTarget(null)}/>
      <Toast show={toast.show} message={toast.message} type={toast.type}/>
    </div>
  );
}