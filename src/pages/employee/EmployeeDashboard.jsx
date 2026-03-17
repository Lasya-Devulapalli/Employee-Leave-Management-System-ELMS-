import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const LEAVE_BALANCE = [
  { type:"Casual Leave",   total:10, used:3,  color:"#2563eb", bg:"#eff6ff"  },
  { type:"Sick Leave",     total:10, used:1,  color:"#9333ea", bg:"#f3e8ff"  },
  { type:"Earned Leave",   total:15, used:2,  color:"#16a34a", bg:"#dcfce7"  },
  { type:"Study Leave",    total:30, used:5,  color:"#b45309", bg:"#fef9c3"  },
];

const RECENT_LEAVES = [
  { id:1, type:"Sick Leave (SL)",     from:"2025-10-21", to:"2025-10-25", days:5, status:"Pending",  reason:"Hospital checkup" },
  { id:2, type:"Casual Leave (CL)",   from:"2025-10-01", to:"2025-10-02", days:2, status:"Approved", reason:"Personal work" },
  { id:3, type:"Earned Leave (EL)",   from:"2025-09-10", to:"2025-09-12", days:3, status:"Rejected", reason:"Family function", adminComment:"Insufficient leave balance" },
];

const statusStyle = (s) =>
  s==="Approved" ? { background:"#dcfce7", color:"#16a34a", fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 }
: s==="Pending"  ? { background:"#fef9c3", color:"#854d0e", fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 }
:                  { background:"#fee2e2", color:"#dc2626", fontSize:10, fontWeight:600, padding:"2px 9px", borderRadius:20 };

export default function EmployeeDashboard() {
  const navigate = useNavigate();
  const { user  } = useAuth();

  const pending  = RECENT_LEAVES.filter(l=>l.status==="Pending").length;
  const approved = RECENT_LEAVES.filter(l=>l.status==="Approved").length;
  const rejected = RECENT_LEAVES.filter(l=>l.status==="Rejected").length;
  const totalRemaining = LEAVE_BALANCE.reduce((s,b)=>s+(b.total-b.used),0);

  const S = {
    page:  { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card:  { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
    th:    { fontSize:11, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"9px 14px", borderBottom:"1px solid #f3f4f6", background:"#f9fafb", letterSpacing:".3px" },
    td:    { fontSize:12, color:"#374151", padding:"10px 14px", borderBottom:"1px solid #f9fafb", verticalAlign:"middle" },
  };

  return (
    <div style={S.page}>

      {/* Welcome header */}
      <div style={{ marginBottom:22, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>Welcome back, {user?.name || "Employee"} 👋</h1>
          <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Here's your leave summary for today</p>
        </div>
        <button onClick={() => navigate("/employee/apply-leave")}
          style={{ padding:"9px 18px", background:"#2563eb", color:"#fff", border:"none", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer", display:"flex", alignItems:"center", gap:7 }}>
          <svg style={{ width:14, height:14, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
          Apply Leave
        </button>
      </div>

      {/* ── STAT CARDS ── */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:14, marginBottom:22 }}>
        {[
          { label:"Leave Balance",    value:totalRemaining, sub:"days remaining",  bg:"#eff6ff", color:"#2563eb", path:"/employee/profile"      },
          { label:"Pending Leaves",   value:pending,        sub:"awaiting approval",bg:"#fef9c3", color:"#b45309", path:"/employee/leave-status" },
          { label:"Approved Leaves",  value:approved,       sub:"this year",        bg:"#dcfce7", color:"#16a34a", path:"/employee/leave-history" },
          { label:"Rejected Leaves",  value:rejected,       sub:"this year",        bg:"#fee2e2", color:"#dc2626", path:"/employee/leave-history" },
        ].map(s => (
          <div key={s.label} onClick={() => navigate(s.path)}
            style={{ ...S.card, padding:"16px 18px", display:"flex", alignItems:"center", gap:13, cursor:"pointer", transition:"transform .12s, box-shadow .12s" }}
            onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.boxShadow="0 4px 14px rgba(0,0,0,.08)"; }}
            onMouseLeave={e=>{ e.currentTarget.style.transform="none"; e.currentTarget.style.boxShadow="0 1px 3px rgba(0,0,0,.04)"; }}
          >
            <div style={{ width:42, height:42, borderRadius:11, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <span style={{ fontSize:20, fontWeight:700, color:s.color }}>{s.value}</span>
            </div>
            <div>
              <div style={{ fontSize:20, fontWeight:700, color:"#111827", lineHeight:1 }}>{s.value}</div>
              <div style={{ fontSize:12, fontWeight:500, color:"#374151", marginTop:2 }}>{s.label}</div>
              <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── LEAVE BALANCE + RECENT ── */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1.6fr", gap:18, marginBottom:22 }}>

        {/* Leave Balance */}
        <div style={{ ...S.card, padding:"18px 20px" }}>
          <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:16 }}>Leave Balance</div>
          {LEAVE_BALANCE.map(b => (
            <div key={b.type} style={{ marginBottom:16 }}>
              <div style={{ display:"flex", justifyContent:"space-between", marginBottom:5 }}>
                <span style={{ fontSize:12, color:"#374151", fontWeight:500 }}>{b.type}</span>
                <span style={{ fontSize:12, color:"#6b7280" }}><strong style={{ color:"#111827" }}>{b.total-b.used}</strong> / {b.total}</span>
              </div>
              <div style={{ background:"#f3f4f6", borderRadius:20, height:7, overflow:"hidden" }}>
                <div style={{ height:"100%", borderRadius:20, background:b.color, width:`${((b.total-b.used)/b.total)*100}%` }}/>
              </div>
              <div style={{ display:"flex", justifyContent:"space-between", marginTop:3 }}>
                <span style={{ fontSize:10, color:"#9ca3af" }}>Used: {b.used}</span>
                <span style={{ fontSize:10, color:"#9ca3af" }}>Left: {b.total-b.used}</span>
              </div>
            </div>
          ))}
        </div>

        {/* Recent Leave Requests */}
        <div style={{ ...S.card, overflow:"hidden" }}>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", borderBottom:"1px solid #f3f4f6" }}>
            <span style={{ fontSize:13, fontWeight:600, color:"#111827" }}>Recent Leave Requests</span>
            <span onClick={() => navigate("/employee/leave-history")} style={{ fontSize:12, color:"#2563eb", cursor:"pointer", fontWeight:500 }}>View all</span>
          </div>
          <table style={{ width:"100%", borderCollapse:"collapse" }}>
            <thead>
              <tr>{["Leave Type","From","To","Days","Status"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {RECENT_LEAVES.map(l => (
                <tr key={l.id}>
                  <td style={S.td}>{l.type}</td>
                  <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.from}</td>
                  <td style={{ ...S.td, color:"#6b7280", fontSize:11 }}>{l.to}</td>
                  <td style={S.td}><span style={{ fontSize:11, fontWeight:600, background:"#f3f4f6", color:"#374151", padding:"2px 7px", borderRadius:6 }}>{l.days}d</span></td>
                  <td style={S.td}><span style={statusStyle(l.status)}>{l.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* ── QUICK ACTIONS ── */}
      <div style={{ ...S.card, padding:"18px 20px" }}>
        <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:14 }}>Quick Actions</div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
          {[
            { label:"Apply Leave",    icon:"📝", path:"/employee/apply-leave",   bg:"#eff6ff", color:"#2563eb" },
            { label:"Leave Status",   icon:"⏳", path:"/employee/leave-status",  bg:"#fef9c3", color:"#b45309" },
            { label:"Leave History",  icon:"📋", path:"/employee/leave-history", bg:"#f3e8ff", color:"#9333ea" },
            { label:"My Profile",     icon:"👤", path:"/employee/profile",       bg:"#dcfce7", color:"#16a34a" },
          ].map(a => (
            <div key={a.label} onClick={() => navigate(a.path)}
              style={{ background:a.bg, borderRadius:12, padding:"16px 14px", textAlign:"center", cursor:"pointer", transition:"all .15s" }}
              onMouseEnter={e=>{ e.currentTarget.style.transform="translateY(-2px)"; e.currentTarget.style.filter="brightness(0.97)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.transform="none"; e.currentTarget.style.filter="none"; }}
            >
              <div style={{ fontSize:24, marginBottom:8 }}>{a.icon}</div>
              <div style={{ fontSize:12, fontWeight:600, color:a.color }}>{a.label}</div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}