import { useState } from "react";

const AV_COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2"];

const INIT_LEAVES = [
  { id:1, emp:"JP",    email:"jp@gmail.com",    phone:"9952649690", dept:"Computer Science", type:"Casual Leave (CL)",       from:"2025-10-18", to:"2025-10-19", days:2, reason:"Personal work",                       file:null,                      status:"Approved", rejectReason:"" },
  { id:2, emp:"Alice", email:"alice@gmail.com",  phone:"9999999999", dept:"AI & DS",          type:"Study Leave (STL)",       from:"2025-10-18", to:"2025-10-19", days:2, reason:"Exam preparation",                    file:null,                      status:"Approved", rejectReason:"" },
  { id:3, emp:"Bob",   email:"bob@gmail.com",    phone:"8888888888", dept:"AI & DS",          type:"Sick Leave (SL)",         from:"2025-10-18", to:"2025-10-19", days:2, reason:"Fever and cold",                      file:null,                      status:"Approved", rejectReason:"" },
  { id:4, emp:"Ajith", email:"ajith@gmail.com",  phone:"4444444444", dept:"AI & DS",          type:"Leave Without Pay (LWP)", from:"2025-10-18", to:"2025-10-19", days:2, reason:"Family emergency",                    file:null,                      status:"Rejected", rejectReason:"Insufficient leave balance" },
  { id:5, emp:"JP",    email:"jp@gmail.com",     phone:"9952649690", dept:"Computer Science", type:"Sick Leave (SL)",         from:"2025-10-21", to:"2025-10-25", days:5, reason:"I need to go to hospital for checkup", file:"medical_certificate.jpg", status:"Pending",  rejectReason:"" },
  { id:6, emp:"Priya", email:"priya@gmail.com",  phone:"9876543210", dept:"Finance",          type:"Casual Leave (CL)",       from:"2025-11-01", to:"2025-11-02", days:2, reason:"Personal work",                       file:null,                      status:"Pending",  rejectReason:"" },
  { id:7, emp:"Rahul", email:"rahul@gmail.com",  phone:"8765432109", dept:"Computer Science", type:"Earned Leave (EL)",       from:"2025-11-05", to:"2025-11-08", days:4, reason:"Family function",                      file:"function_invite.pdf",     status:"Pending",  rejectReason:"" },
];

const LEAVE_BALANCE = {
  "JP":    [{type:"Casual Leave",total:10,used:3,color:"#2563eb"},{type:"Sick Leave",total:10,used:5,color:"#9333ea"},{type:"Earned Leave",total:15,used:2,color:"#16a34a"}],
  "Alice": [{type:"Casual Leave",total:10,used:2,color:"#2563eb"},{type:"Sick Leave",total:10,used:1,color:"#9333ea"},{type:"Study Leave",total:30,used:10,color:"#b45309"}],
  "Bob":   [{type:"Casual Leave",total:10,used:4,color:"#2563eb"},{type:"Sick Leave",total:10,used:6,color:"#9333ea"},{type:"Earned Leave",total:15,used:3,color:"#16a34a"}],
  "Ajith": [{type:"Casual Leave",total:10,used:1,color:"#2563eb"},{type:"Sick Leave",total:10,used:2,color:"#9333ea"},{type:"Earned Leave",total:15,used:0,color:"#16a34a"}],
  "Priya": [{type:"Casual Leave",total:10,used:5,color:"#2563eb"},{type:"Sick Leave",total:10,used:1,color:"#9333ea"},{type:"Earned Leave",total:15,used:4,color:"#16a34a"}],
  "Rahul": [{type:"Casual Leave",total:10,used:6,color:"#2563eb"},{type:"Sick Leave",total:10,used:2,color:"#9333ea"},{type:"Earned Leave",total:15,used:8,color:"#16a34a"}],
};

const LEAVE_HISTORY = {
  "JP":    [{type:"Casual Leave (CL)",from:"2025-08-10",to:"2025-08-11",days:2,status:"Approved"},{type:"Sick Leave (SL)",from:"2025-09-05",to:"2025-09-06",days:2,status:"Approved"}],
  "Alice": [{type:"Study Leave (STL)",from:"2025-07-01",to:"2025-07-03",days:3,status:"Approved"},{type:"Casual Leave (CL)",from:"2025-09-20",to:"2025-09-20",days:1,status:"Rejected"}],
  "Bob":   [{type:"Sick Leave (SL)",from:"2025-06-15",to:"2025-06-17",days:3,status:"Approved"}],
  "Ajith": [{type:"Casual Leave (CL)",from:"2025-08-01",to:"2025-08-01",days:1,status:"Approved"}],
  "Priya": [{type:"Earned Leave (EL)",from:"2025-05-10",to:"2025-05-14",days:5,status:"Approved"},{type:"Sick Leave (SL)",from:"2025-09-01",to:"2025-09-01",days:1,status:"Approved"}],
  "Rahul": [{type:"Casual Leave (CL)",from:"2025-04-20",to:"2025-04-22",days:3,status:"Approved"},{type:"Casual Leave (CL)",from:"2025-07-10",to:"2025-07-11",days:2,status:"Rejected"}],
};

const DEPARTMENTS = ["Computer Science","AI & DS","Electronics","HR","Transport","Finance"];
const LEAVE_TYPES = ["Casual Leave (CL)","Sick Leave (SL)","Study Leave (STL)","Leave Without Pay (LWP)","Earned Leave (EL)"];

const ini = (n) => n.split(" ").map(w => w[0]).join("").toUpperCase().slice(0,2);

const statusStyle = (s) => ({
  fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:20, display:"inline-block",
  ...(s==="Approved"?{background:"#dcfce7",color:"#16a34a"}:s==="Pending"?{background:"#fef9c3",color:"#854d0e"}:{background:"#fee2e2",color:"#dc2626"}),
});

const S = {
  page:       { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  conflict:   { background:"#fefce8", border:"1px solid #fde047", borderRadius:12, padding:"12px 16px", marginBottom:14, display:"flex", alignItems:"flex-start", gap:10 },
  statsRow:   { display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12, marginBottom:14 },
  mstat:      { background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"13px 15px", display:"flex", alignItems:"center", gap:10, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  msi:        { width:36, height:36, borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 },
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

/* ── Toast ── */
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

/* ── Reject Reason Modal ── */
function RejectModal({ leave, onConfirm, onCancel }) {
  const [reason, setReason] = useState("");
  if (!leave) return null;
  return (
    <div style={S.overlay} onClick={onCancel}>
      <div style={S.smModal} onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Reject Leave Request</span>
          <button onClick={onCancel} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
        {/* Employee info */}
        <div style={{ padding:"14px 22px", background:"#fef2f2", borderBottom:"1px solid #fecaca", display:"flex", alignItems:"center", gap:10 }}>
          <svg style={{ width:16, height:16, stroke:"#dc2626", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round", flexShrink:0 }} viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
          </svg>
          <div style={{ fontSize:12, color:"#991b1b" }}>
            Rejecting <strong>{leave.emp}</strong>'s {leave.type} ({leave.from} → {leave.to})
          </div>
        </div>
        {/* Reason input */}
        <div style={{ padding:"18px 22px" }}>
          <div style={{ fontSize:12, fontWeight:500, color:"#374151", marginBottom:8 }}>
            Reason for rejection <span style={{ color:"#dc2626" }}>*</span>
          </div>
          <textarea
            value={reason}
            onChange={e => setReason(e.target.value)}
            placeholder="e.g. Insufficient leave balance, Critical project deadline, Team already on leave..."
            rows={4}
            style={{ width:"100%", padding:"10px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", resize:"vertical", boxSizing:"border-box", lineHeight:1.6 }}
          />
          <div style={{ fontSize:11, color:"#9ca3af", marginTop:6 }}>
            This reason will be visible to the employee.
          </div>
        </div>
        {/* Footer */}
        <div style={{ padding:"0 22px 20px", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button style={S.bcn} onClick={onCancel}>Cancel</button>
          <button
            style={{ ...S.bcr, opacity: reason.trim() ? 1 : 0.5, cursor: reason.trim() ? "pointer" : "not-allowed" }}
            onClick={() => { if (reason.trim()) onConfirm(reason.trim()); }}
          >
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}

/* ── Leave Detail Modal ── */
function LeaveDetailModal({ leave, onApprove, onRejectClick, onClose }) {
  const [activeTab, setActiveTab] = useState("details");
  if (!leave) return null;

  const oi        = INIT_LEAVES.findIndex(l => l.id === leave.id);
  const col       = AV_COLORS[Math.max(oi,0) % AV_COLORS.length];
  const balances  = LEAVE_BALANCE[leave.emp]  || [];
  const history   = LEAVE_HISTORY[leave.emp]  || [];
  const isPending = leave.status === "Pending";

  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Leave Request Details</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>

        {/* Employee row */}
        <div style={{ padding:"16px 22px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <div style={{ width:46, height:46, borderRadius:"50%", background:col, display:"flex", alignItems:"center", justifyContent:"center", fontSize:15, fontWeight:700, color:"#fff", flexShrink:0 }}>
              {ini(leave.emp)}
            </div>
            <div>
              <div style={{ fontSize:15, fontWeight:600, color:"#111827" }}>{leave.emp}</div>
              <div style={{ fontSize:12, color:"#9ca3af", marginTop:1 }}>{leave.email}</div>
              <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{leave.phone} · {leave.dept}</div>
            </div>
          </div>
          <span style={statusStyle(leave.status)}>{leave.status}</span>
        </div>

        {/* Tabs */}
        <div style={{ display:"flex", padding:"0 22px", borderBottom:"1px solid #f3f4f6", background:"#fafafa" }}>
          {[{key:"details",label:"Leave Details"},{key:"balance",label:"Leave Balance"},{key:"history",label:"Leave History"}].map(t=>(
            <button key={t.key} onClick={()=>setActiveTab(t.key)}
              style={{ padding:"11px 16px", background:"none", border:"none", borderBottom:activeTab===t.key?"2px solid #2563eb":"2px solid transparent", fontSize:12, fontWeight:activeTab===t.key?600:400, color:activeTab===t.key?"#2563eb":"#6b7280", cursor:"pointer", marginBottom:"-1px" }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab content */}
        <div style={{ padding:"18px 22px" }}>

          {activeTab === "details" && (
            <>
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, marginBottom:16 }}>
                {[["LEAVE TYPE",leave.type],["DURATION",`${leave.from} → ${leave.to}`],["DAYS",`${leave.days} day${leave.days>1?"s":""}`],["STATUS",leave.status]].map(([l,v])=>(
                  <div key={l} style={{ background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>
                    <div style={{ fontSize:10, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:3 }}>{l}</div>
                    <div style={{ fontSize:13, fontWeight:500, color:"#111827" }}>{v}</div>
                  </div>
                ))}
              </div>

              {/* Reason */}
              <div style={{ marginBottom:16 }}>
                <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>REASON FROM EMPLOYEE</div>
                <div style={{ background:"#f9fafb", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#374151", lineHeight:1.6 }}>
                  {leave.reason || "No reason provided"}
                </div>
              </div>

              {/* Rejection reason — show if rejected */}
              {leave.status === "Rejected" && leave.rejectReason && (
                <div style={{ marginBottom:16 }}>
                  <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>REJECTION REASON (ADMIN)</div>
                  <div style={{ background:"#fef2f2", border:"1px solid #fecaca", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#991b1b", lineHeight:1.6 }}>
                    {leave.rejectReason}
                  </div>
                </div>
              )}

              {/* File */}
              <div>
                <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>SUPPORTING DOCUMENT</div>
                {leave.file ? (
                  <div style={{ background:"#f9fafb", border:"1px solid #e5e7eb", borderRadius:10, padding:14, display:"flex", alignItems:"center", gap:12 }}>
                    <div style={{ width:38, height:38, background:"#eff6ff", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                      <svg style={{ width:18, height:18, stroke:"#2563eb", strokeWidth:1.5, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/>
                      </svg>
                    </div>
                    <div style={{ flex:1 }}>
                      <div style={{ fontSize:13, fontWeight:500, color:"#111827", marginBottom:2 }}>{leave.file}</div>
                      <div style={{ fontSize:11, color:"#9ca3af" }}>Uploaded by employee</div>
                    </div>
                    <button style={{ padding:"6px 14px", background:"#2563eb", color:"#fff", border:"none", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:5 }}>
                      <svg style={{ width:11, height:11, stroke:"#fff", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>
                      </svg>
                      Download
                    </button>
                  </div>
                ) : (
                  <div style={{ background:"#f9fafb", borderRadius:9, padding:"11px 13px", fontSize:13, color:"#9ca3af", textAlign:"center" }}>
                    No document uploaded
                  </div>
                )}
              </div>
            </>
          )}

          {activeTab === "balance" && (
            <div>
              <div style={{ fontSize:12, color:"#6b7280", marginBottom:14, lineHeight:1.6 }}>
                Current leave balance for <strong style={{ color:"#111827" }}>{leave.emp}</strong>
              </div>
              {balances.map(b => (
                <div key={b.type} style={{ marginBottom:16 }}>
                  <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                    <span style={{ fontSize:13, color:"#374151", fontWeight:500 }}>{b.type}</span>
                    <span style={{ fontSize:12, color:"#6b7280" }}><strong style={{ color:"#111827" }}>{b.total-b.used}</strong> / {b.total} remaining</span>
                  </div>
                  <div style={{ background:"#f3f4f6", borderRadius:20, height:8, overflow:"hidden" }}>
                    <div style={{ height:"100%", borderRadius:20, background:b.color, width:`${((b.total-b.used)/b.total)*100}%` }}/>
                  </div>
                  <div style={{ display:"flex", justifyContent:"space-between", marginTop:3 }}>
                    <span style={{ fontSize:10, color:"#9ca3af" }}>Used: {b.used}</span>
                    <span style={{ fontSize:10, color:"#9ca3af" }}>Remaining: {b.total-b.used}</span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === "history" && (
            <div>
              <div style={{ fontSize:12, color:"#6b7280", marginBottom:14 }}>
                Past leave requests for <strong style={{ color:"#111827" }}>{leave.emp}</strong>
              </div>
              {history.length === 0 ? (
                <div style={{ textAlign:"center", color:"#d1d5db", fontSize:13, padding:32 }}>No leave history found</div>
              ) : (
                <table style={{ width:"100%", borderCollapse:"collapse" }}>
                  <thead>
                    <tr>{["Leave Type","From","To","Days","Status"].map(h=>(
                      <th key={h} style={{ fontSize:10, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"7px 10px", borderBottom:"1px solid #f3f4f6", background:"#f9fafb", letterSpacing:".3px" }}>{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {history.map((h,i)=>(
                      <tr key={i} style={{ borderBottom:"1px solid #f9fafb" }}>
                        <td style={{ fontSize:12, color:"#374151", padding:"9px 10px" }}>{h.type}</td>
                        <td style={{ fontSize:11, color:"#6b7280", padding:"9px 10px" }}>{h.from}</td>
                        <td style={{ fontSize:11, color:"#6b7280", padding:"9px 10px" }}>{h.to}</td>
                        <td style={{ fontSize:11, color:"#374151", padding:"9px 10px" }}>{h.days}d</td>
                        <td style={{ padding:"9px 10px" }}><span style={statusStyle(h.status)}>{h.status}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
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

/* ── Main ── */
export default function ViewLeaves() {
  const [leaves,        setLeaves       ] = useState(INIT_LEAVES);
  const [search,        setSearch       ] = useState("");
  const [deptF,         setDeptF        ] = useState("");
  const [typeF,         setTypeF        ] = useState("");
  const [statusF,       setStatusF      ] = useState("");
  const [detailId,      setDetailId     ] = useState(null);
  const [rejectTarget,  setRejectTarget ] = useState(null); // leave to reject
  const [showConflict,  setShowConflict ] = useState(true);
  const [toast,         setToast        ] = useState({ show:false, message:"", type:"ok" });

  const showToast = (message, type="ok") => {
    setToast({ show:true, message, type });
    setTimeout(() => setToast(t=>({...t,show:false})), 3000);
  };

  /* Approve */
  const approve = (id) => {
    const l = leaves.find(x=>x.id===id);
    setLeaves(leaves.map(x=>x.id===id?{...x,status:"Approved",rejectReason:""}:x));
    setDetailId(null);
    showToast(`${l.emp}'s leave approved`,"ok");
  };

  /* Open reject reason modal */
  const openReject = (id) => {
    setDetailId(null); // close detail modal first
    setRejectTarget(leaves.find(x=>x.id===id));
  };

  /* Confirm rejection with reason */
  const confirmReject = (reason) => {
    const l = rejectTarget;
    setLeaves(leaves.map(x=>x.id===l.id?{...x,status:"Rejected",rejectReason:reason}:x));
    setRejectTarget(null);
    showToast(`${l.emp}'s leave rejected`,"err");
  };

  const filtered = leaves.filter(l=>
    (!search  || l.emp.toLowerCase().includes(search.toLowerCase())) &&
    (!deptF   || l.dept  === deptF) &&
    (!typeF   || l.type  === typeF) &&
    (!statusF || l.status === statusF)
  );

  const total    = leaves.length;
  const pending  = leaves.filter(l=>l.status==="Pending").length;
  const approved = leaves.filter(l=>l.status==="Approved").length;
  const rejected = leaves.filter(l=>l.status==="Rejected").length;

  const conflicts=[];
  const dateMap={};
  leaves.filter(l=>l.status!=="Rejected").forEach(l=>{
    const key=`${l.dept}|${l.from}`;
    dateMap[key]=dateMap[key]||[];
    dateMap[key].push(l);
  });
  Object.entries(dateMap).forEach(([key,arr])=>{
    if(arr.length>=2){const[dept,date]=key.split("|");conflicts.push(`Department ${dept} has ${arr.length} leave applications on ${date}`);}
  });

  const detailLeave = leaves.find(l=>l.id===detailId)||null;

  return (
    <div style={S.page}>
      <div style={{marginBottom:16}}>
        <h1 style={{fontSize:18,fontWeight:600,color:"#111827"}}>View Leaves</h1>
        <p style={{fontSize:12,color:"#9ca3af",marginTop:3}}>Review, approve or reject employee leave requests</p>
      </div>

      {/* Conflict Warning */}
      {showConflict && conflicts.length>0 && (
        <div style={S.conflict}>
          <svg style={{width:16,height:16,stroke:"#ca8a04",strokeWidth:2,fill:"none",strokeLinecap:"round",strokeLinejoin:"round",flexShrink:0,marginTop:1}} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
          <div style={{flex:1}}>
            <div style={{fontSize:12,fontWeight:600,color:"#854d0e",marginBottom:4}}>Department Leave Conflict Detected</div>
            {conflicts.map((c,i)=><div key={i} style={{fontSize:12,color:"#713f12",lineHeight:1.7}}>• {c}</div>)}
          </div>
          <button onClick={()=>setShowConflict(false)} style={{background:"none",border:"none",cursor:"pointer",color:"#ca8a04",fontSize:16,lineHeight:1,padding:"0 2px",marginLeft:"auto"}}>✕</button>
        </div>
      )}

      {/* Stats */}
      <div style={S.statsRow}>
        {[
          {label:"Total Requests",value:total,   bg:"#f3f4f6",color:"#374151"},
          {label:"Pending",       value:pending, bg:"#fef9c3",color:"#b45309"},
          {label:"Approved",      value:approved,bg:"#dcfce7",color:"#16a34a"},
          {label:"Rejected",      value:rejected,bg:"#fee2e2",color:"#dc2626"},
        ].map(s=>(
          <div key={s.label} style={S.mstat}>
            <div style={{...S.msi,background:s.bg}}><span style={{fontSize:17,fontWeight:700,color:s.color}}>{s.value}</span></div>
            <div><div style={{fontSize:18,fontWeight:700,color:"#111827",lineHeight:1}}>{s.value}</div><div style={{fontSize:11,color:"#9ca3af",marginTop:2}}>{s.label}</div></div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div style={S.filterCard}>
        <div style={{fontSize:11,fontWeight:600,color:"#6b7280",marginBottom:10}}>FILTER REQUESTS</div>
        <div style={S.filterRow}>
          <input style={S.finp} placeholder="Search by employee name..." value={search} onChange={e=>setSearch(e.target.value)}/>
          <select style={S.fsel} value={deptF} onChange={e=>setDeptF(e.target.value)}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
          </select>
          <select style={S.fsel} value={typeF} onChange={e=>setTypeF(e.target.value)}>
            <option value="">All Leave Types</option>
            {LEAVE_TYPES.map(t=><option key={t}>{t}</option>)}
          </select>
          <select style={S.fsel} value={statusF} onChange={e=>setStatusF(e.target.value)}>
            <option value="">All Status</option>
            <option>Pending</option><option>Approved</option><option>Rejected</option>
          </select>
          <button onClick={()=>{setSearch("");setDeptF("");setTypeF("");setStatusF("");}}
            style={{padding:"8px 12px",background:"#f3f4f6",color:"#374151",border:"1px solid #e5e7eb",borderRadius:9,fontSize:13,cursor:"pointer"}}>Reset</button>
        </div>
      </div>

      {/* Table */}
      <div style={S.tcard}>
        <div style={S.ttop}>
          <span style={{fontSize:13,fontWeight:600,color:"#111827"}}>All Leave Requests</span>
          <span style={{fontSize:12,color:"#9ca3af"}}>Showing {filtered.length} request{filtered.length!==1?"s":""}</span>
        </div>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead>
            <tr>{["#","Employee","Department","Leave Type","From","To","Days","File","Status","Actions"].map(h=>(
              <th key={h} style={S.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length===0?(
              <tr><td colSpan={10} style={{textAlign:"center",color:"#d1d5db",fontSize:13,padding:36}}>No leave requests found</td></tr>
            ):filtered.map((l,i)=>{
              const oi=leaves.indexOf(l);
              const col=AV_COLORS[oi%AV_COLORS.length];
              return(
                <tr key={l.id} style={{borderBottom:"1px solid #f9fafb"}}
                  onMouseEnter={e=>e.currentTarget.style.background="#fafbff"}
                  onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                  <td style={{...S.td,color:"#9ca3af",fontSize:11}}>{String(i+1).padStart(2,"0")}</td>
                  <td style={{...S.td,cursor:"pointer"}} onClick={()=>setDetailId(l.id)}>
                    <div style={{display:"flex",alignItems:"center",gap:8}}>
                      <div style={{...S.empAv,background:col}}>{ini(l.emp)}</div>
                      <div>
                        <div style={{fontWeight:500,color:"#2563eb",fontSize:12,textDecoration:"underline",textDecorationColor:"#bfdbfe"}}>{l.emp}</div>
                        <div style={{fontSize:10,color:"#9ca3af",marginTop:1}}>{l.dept}</div>
                      </div>
                    </div>
                  </td>
                  <td style={S.td}><span style={{background:"#f3f4f6",color:"#374151",fontSize:10,fontWeight:500,padding:"2px 7px",borderRadius:5}}>{l.dept}</span></td>
                  <td style={{...S.td,fontSize:12}}>{l.type}</td>
                  <td style={{...S.td,color:"#6b7280",fontSize:11,whiteSpace:"nowrap"}}>{l.from}</td>
                  <td style={{...S.td,color:"#6b7280",fontSize:11,whiteSpace:"nowrap"}}>{l.to}</td>
                  <td style={S.td}>
                    <span style={{fontSize:11,fontWeight:600,padding:"2px 7px",borderRadius:6,display:"inline-block",...(l.days>2?{background:"#fef9c3",color:"#854d0e"}:{background:"#f3f4f6",color:"#374151"})}}>
                      {l.days}d
                    </span>
                  </td>
                  <td style={S.td}>
                    {l.file
                      ?<span style={{fontSize:10,color:"#2563eb",cursor:"pointer",textDecoration:"underline"}} onClick={()=>setDetailId(l.id)}>📎 View</span>
                      :<span style={{fontSize:11,color:"#d1d5db"}}>—</span>}
                  </td>
                  <td style={S.td}>
                    <div>
                      <span style={statusStyle(l.status)}>{l.status}</span>
                      {l.status==="Rejected" && l.rejectReason && (
                        <div style={{fontSize:10,color:"#9ca3af",marginTop:3,maxWidth:120,overflow:"hidden",textOverflow:"ellipsis",whiteSpace:"nowrap"}} title={l.rejectReason}>
                          ↳ {l.rejectReason}
                        </div>
                      )}
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{display:"flex",gap:4,alignItems:"center"}}>
                      <button style={S.btnView} onClick={()=>setDetailId(l.id)}>
                        <svg style={{width:10,height:10,stroke:"#2563eb",strokeWidth:2,fill:"none",strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>
                        View
                      </button>
                      {l.status==="Pending" && <>
                        <button style={S.btnApprove} onClick={()=>approve(l.id)}>
                          <svg style={{width:10,height:10,stroke:"#16a34a",strokeWidth:2.5,fill:"none",strokeLinecap:"round"}} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                          Approve
                        </button>
                        <button style={S.btnReject} onClick={()=>openReject(l.id)}>
                          <svg style={{width:10,height:10,stroke:"#dc2626",strokeWidth:2.5,fill:"none",strokeLinecap:"round"}} viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                          Reject
                        </button>
                      </>}
                      {l.status!=="Pending" && <span style={{fontSize:11,color:"#9ca3af",fontStyle:"italic"}}>{l.status}</span>}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Detail modal */}
      <LeaveDetailModal
        leave={detailLeave}
        onApprove={()=>approve(detailId)}
        onRejectClick={()=>openReject(detailId)}
        onClose={()=>setDetailId(null)}
      />

      {/* Reject reason modal */}
      <RejectModal
        leave={rejectTarget}
        onConfirm={confirmReject}
        onCancel={()=>setRejectTarget(null)}
      />

      <Toast show={toast.show} message={toast.message} type={toast.type}/>
    </div>
  );
}