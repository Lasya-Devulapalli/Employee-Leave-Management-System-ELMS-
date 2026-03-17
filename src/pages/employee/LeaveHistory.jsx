import { useState } from "react";
import { useNavigate } from "react-router-dom";

const HISTORY = [
  { id:1,  type:"Sick Leave (SL)",        from:"2025-10-21", to:"2025-10-25", days:5, reason:"Hospital checkup",         file:"medical_cert.jpg", status:"Pending",  appliedOn:"2025-10-19", adminComment:"" },
  { id:2,  type:"Casual Leave (CL)",      from:"2025-11-01", to:"2025-11-02", days:2, reason:"Personal work",            file:null,               status:"Pending",  appliedOn:"2025-10-28", adminComment:"" },
  { id:3,  type:"Earned Leave (EL)",      from:"2025-10-01", to:"2025-10-03", days:3, reason:"Family function",          file:"invite.pdf",       status:"Approved", appliedOn:"2025-09-28", adminComment:"Approved. Enjoy your time off!" },
  { id:4,  type:"Casual Leave (CL)",      from:"2025-09-10", to:"2025-09-11", days:2, reason:"Personal work",            file:null,               status:"Approved", appliedOn:"2025-09-08", adminComment:"" },
  { id:5,  type:"Leave Without Pay (LWP)",from:"2025-08-15", to:"2025-08-17", days:3, reason:"Extended emergency",       file:"document.pdf",     status:"Rejected", appliedOn:"2025-08-12", adminComment:"Team is short-staffed. Please reschedule." },
  { id:6,  type:"Sick Leave (SL)",        from:"2025-07-20", to:"2025-07-21", days:2, reason:"Fever",                   file:null,               status:"Rejected", appliedOn:"2025-07-18", adminComment:"Insufficient sick leave balance." },
  { id:7,  type:"Study Leave (STL)",      from:"2025-06-10", to:"2025-06-12", days:3, reason:"Exam preparation",         file:"hall_ticket.pdf",  status:"Approved", appliedOn:"2025-06-08", adminComment:"Good luck!" },
  { id:8,  type:"Casual Leave (CL)",      from:"2025-05-02", to:"2025-05-02", days:1, reason:"Personal errand",          file:null,               status:"Approved", appliedOn:"2025-04-30", adminComment:"" },
  { id:9,  type:"Earned Leave (EL)",      from:"2025-04-14", to:"2025-04-18", days:5, reason:"Vacation",                 file:null,               status:"Approved", appliedOn:"2025-04-10", adminComment:"Approved." },
  { id:10, type:"Sick Leave (SL)",        from:"2025-03-05", to:"2025-03-06", days:2, reason:"Cold and fever",           file:null,               status:"Rejected", appliedOn:"2025-03-04", adminComment:"Please submit medical certificate." },
];

const statusBadge = (s) => ({
  fontSize:10, fontWeight:600, padding:"3px 10px", borderRadius:20, display:"inline-block",
  ...(s==="Approved"?{background:"#dcfce7",color:"#16a34a"}:s==="Pending"?{background:"#fef9c3",color:"#854d0e"}:{background:"#fee2e2",color:"#dc2626"}),
});

function DetailModal({ leave, onClose }) {
  if (!leave) return null;
  const colors = { Approved:{ bg:"#dcfce7", color:"#16a34a", border:"#bbf7d0", icon:"✓" }, Pending:{ bg:"#fef9c3", color:"#854d0e", border:"#fde047", icon:"⏳" }, Rejected:{ bg:"#fee2e2", color:"#dc2626", border:"#fecaca", icon:"✕" } };
  const m = colors[leave.status];
  return (
    <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:16 }} onClick={onClose}>
      <div style={{ background:"#fff", borderRadius:16, width:"100%", maxWidth:480, boxShadow:"0 20px 60px rgba(0,0,0,.18)", overflow:"hidden" }} onClick={e=>e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Leave Details</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280", display:"flex", alignItems:"center", justifyContent:"center" }}>✕</button>
        </div>
        <div style={{ padding:"12px 22px", background:m.bg, borderBottom:`1px solid ${m.border}`, display:"flex", alignItems:"center", gap:10 }}>
          <span style={{ fontSize:18 }}>{m.icon}</span>
          <div style={{ fontSize:13, fontWeight:600, color:m.color }}>Leave {leave.status} · Applied on {leave.appliedOn}</div>
        </div>
        <div style={{ padding:"16px 22px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10, borderBottom:"1px solid #f3f4f6" }}>
          {[["LEAVE TYPE",leave.type],["DAYS",`${leave.days} day${leave.days>1?"s":""}`],["FROM DATE",leave.from],["TO DATE",leave.to],["DOCUMENT",leave.file||"Not uploaded"],["STATUS",leave.status]].map(([l,v])=>(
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
            <div style={{ fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:6 }}>{leave.status==="Rejected"?"REJECTION REASON (ADMIN)":"ADMIN COMMENT"}</div>
            <div style={{ fontSize:13, color:leave.status==="Rejected"?"#991b1b":"#374151", background:leave.status==="Rejected"?"#fef2f2":"#f9fafb", border:`1px solid ${leave.status==="Rejected"?"#fecaca":"#f3f4f6"}`, borderRadius:9, padding:"10px 12px", lineHeight:1.6 }}>{leave.adminComment}</div>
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
  const navigate    = useNavigate();
  const [search,    setSearch   ] = useState("");
  const [typeF,     setTypeF    ] = useState("");
  const [statusF,   setStatusF  ] = useState("");
  const [yearF,     setYearF    ] = useState("");
  const [viewLeave, setViewLeave] = useState(null);

  const years   = [...new Set(HISTORY.map(l=>l.appliedOn.split("-")[0]))].sort((a,b)=>b-a);
  const types   = [...new Set(HISTORY.map(l=>l.type))];
  const approved = HISTORY.filter(l=>l.status==="Approved").length;
  const rejected = HISTORY.filter(l=>l.status==="Rejected").length;
  const pending  = HISTORY.filter(l=>l.status==="Pending").length;
  const totalDays = HISTORY.filter(l=>l.status==="Approved").reduce((s,l)=>s+l.days,0);

  const filtered = HISTORY.filter(l => {
    const ms = !search || l.type.toLowerCase().includes(search.toLowerCase()) || l.reason.toLowerCase().includes(search.toLowerCase());
    const mt = !typeF   || l.type === typeF;
    const ms2= !statusF || l.status === statusF;
    const my = !yearF   || l.appliedOn.startsWith(yearF);
    return ms && mt && ms2 && my;
  });

  const S = {
    page:  { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card:  { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
    th:    { fontSize:11, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"10px 14px", borderBottom:"1px solid #f3f4f6", background:"#f9fafb", letterSpacing:".3px", whiteSpace:"nowrap" },
    td:    { fontSize:12, color:"#374151", padding:"11px 14px", borderBottom:"1px solid #f9fafb", verticalAlign:"middle" },
    sel:   { padding:"8px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer" },
    inp:   { padding:"8px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", flex:1 },
  };

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ marginBottom:22, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>Leave History</h1>
          <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Complete record of all your leave requests</p>
        </div>
        <button onClick={()=>navigate("/employee/apply-leave")}
          style={{ padding:"9px 18px", background:"#2563eb", color:"#fff", border:"none", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:7 }}>
          <svg style={{ width:14, height:14, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Apply Leave
        </button>
      </div>

      {/* Summary stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:20 }}>
        {[
          { label:"Total Requests", value:HISTORY.length, bg:"#f3f4f6", color:"#374151" },
          { label:"Approved",       value:approved,        bg:"#dcfce7", color:"#16a34a" },
          { label:"Rejected",       value:rejected,        bg:"#fee2e2", color:"#dc2626" },
          { label:"Days Taken",     value:totalDays,       bg:"#eff6ff", color:"#2563eb" },
        ].map(s=>(
          <div key={s.label} style={{ ...S.card, padding:"14px 16px", display:"flex", alignItems:"center", gap:12 }}>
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

      {/* Filters */}
      <div style={{ ...S.card, padding:"14px 18px", marginBottom:16, display:"flex", gap:10, flexWrap:"wrap", alignItems:"center" }}>
        <input style={S.inp} placeholder="Search by type or reason..." value={search} onChange={e=>setSearch(e.target.value)}/>
        <select style={S.sel} value={typeF} onChange={e=>setTypeF(e.target.value)}>
          <option value="">All Types</option>
          {types.map(t=><option key={t}>{t}</option>)}
        </select>
        <select style={S.sel} value={statusF} onChange={e=>setStatusF(e.target.value)}>
          <option value="">All Status</option>
          <option>Approved</option><option>Pending</option><option>Rejected</option>
        </select>
        <select style={S.sel} value={yearF} onChange={e=>setYearF(e.target.value)}>
          <option value="">All Years</option>
          {years.map(y=><option key={y}>{y}</option>)}
        </select>
        <button onClick={()=>{setSearch("");setTypeF("");setStatusF("");setYearF("");}}
          style={{ padding:"8px 14px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:9, fontSize:13, cursor:"pointer" }}>
          Reset
        </button>
      </div>

      {/* Table */}
      <div style={{ ...S.card, overflow:"hidden" }}>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", borderBottom:"1px solid #f3f4f6" }}>
          <span style={{ fontSize:13, fontWeight:600, color:"#111827" }}>All Leave Records</span>
          <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {filtered.length} of {HISTORY.length} records</span>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["#","Leave Type","Applied On","From","To","Days","Document","Status","Admin Comment","Action"].map(h=>(
              <th key={h} style={S.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {filtered.length===0?(
              <tr><td colSpan={10} style={{ textAlign:"center", color:"#d1d5db", fontSize:13, padding:48 }}>No records found</td></tr>
            ):filtered.map((l,i)=>(
              <tr key={l.id}
                onMouseEnter={e=>e.currentTarget.style.background="#fafbff"}
                onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                <td style={{ ...S.td, color:"#9ca3af", fontSize:11 }}>{String(i+1).padStart(2,"0")}</td>
                <td style={{ ...S.td, fontWeight:500, color:"#111827", maxWidth:160 }}>{l.type}</td>
                <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.appliedOn}</td>
                <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.from}</td>
                <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.to}</td>
                <td style={S.td}>
                  <span style={{ fontSize:11, fontWeight:600, padding:"2px 7px", borderRadius:6, background:l.days>2?"#fef9c3":"#f3f4f6", color:l.days>2?"#854d0e":"#374151" }}>{l.days}d</span>
                </td>
                <td style={S.td}>
                  {l.file?<span style={{ fontSize:11, color:"#2563eb", cursor:"pointer" }}>📎 {l.file}</span>:<span style={{ fontSize:11, color:"#d1d5db" }}>—</span>}
                </td>
                <td style={S.td}><span style={statusBadge(l.status)}>{l.status}</span></td>
                <td style={{ ...S.td, maxWidth:160 }}>
                  {l.adminComment
                    ? <span style={{ fontSize:11, color: l.status==="Rejected"?"#dc2626":"#6b7280", overflow:"hidden", textOverflow:"ellipsis", whiteSpace:"nowrap", display:"block", maxWidth:150 }} title={l.adminComment}>{l.adminComment}</span>
                    : <span style={{ fontSize:11, color:"#d1d5db" }}>—</span>}
                </td>
                <td style={S.td}>
                  <button onClick={()=>setViewLeave(l)}
                    style={{ padding:"4px 11px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:6, fontSize:11, fontWeight:600, cursor:"pointer" }}>
                    View
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DetailModal leave={viewLeave} onClose={()=>setViewLeave(null)}/>
    </div>
  );
}