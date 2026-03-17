import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

const STATS = [
  { label:"Total Employees",   value:124, trend:"↑ 4 added this month",  trendColor:"#16a34a", bg:"#eff6ff", color:"#2563eb", path:"/admin/employees"   },
  { label:"Total Departments", value:8,   trend:"No change this month",   trendColor:"#9ca3af", bg:"#f3e8ff", color:"#9333ea", path:"/admin/departments"  },
  { label:"Pending Requests",  value:12,  trend:"↑ 3 new today",          trendColor:"#b45309", bg:"#fef9c3", color:"#b45309", path:"/admin/view-leaves"  },
  { label:"Approved Leaves",   value:47,  trend:"↑ 12 this month",        trendColor:"#16a34a", bg:"#dcfce7", color:"#16a34a", path:"/admin/view-leaves"  },
  { label:"Rejected Leaves",   value:9,   trend:"↓ 2 less than last month",trendColor:"#dc2626", bg:"#fee2e2", color:"#dc2626", path:"/admin/view-leaves"  },
];

const QUICK = [
  { label:"Add Department",       path:"/admin/departments",  bg:"#f3e8ff", color:"#9333ea" },
  { label:"Manage Leave Types",   path:"/admin/leave-types",  bg:"#fef9c3", color:"#b45309" },
  { label:"Review Leaves",        path:"/admin/view-leaves",  bg:"#dcfce7", color:"#16a34a" },
  { label:"View Charts",          path:"/admin/analytics",    bg:"#eff6ff", color:"#2563eb" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  return (
    <div style={{ background:"#f5f6fa", minHeight:"100%", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>
      <div style={{ marginBottom:28 }}>
        <h2 style={{ fontSize:20, fontWeight:600, color:"#111827", marginBottom:4 }}>Welcome back, {user?.name || "Admin"}</h2>
        <p style={{ fontSize:13, color:"#9ca3af" }}>Here's what's happening in your organisation today.</p>
      </div>

      {/* Row 1 — 3 cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:16, marginBottom:16 }}>
        {STATS.slice(0,3).map(s => <StatCard key={s.label} s={s} navigate={navigate}/>)}
      </div>

      {/* Row 2 — 2 cards */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(2,1fr)", gap:16, marginBottom:32 }}>
        {STATS.slice(3).map(s => <StatCard key={s.label} s={s} navigate={navigate}/>)}
      </div>

      {/* Quick actions */}
      <div style={{ fontSize:14, fontWeight:600, color:"#111827", marginBottom:14 }}>Quick actions</div>
      <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:12 }}>
        {QUICK.map(q => (
          <div key={q.label} onClick={() => navigate(q.path)}
            style={{ background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"16px 14px", cursor:"pointer", display:"flex", flexDirection:"column", alignItems:"center", gap:9, textAlign:"center", transition:"background .12s" }}
            onMouseEnter={e=>e.currentTarget.style.background="#f0f4ff"}
            onMouseLeave={e=>e.currentTarget.style.background="#fff"}
          >
            <div style={{ width:36, height:36, borderRadius:9, background:q.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontSize:18, color:q.color, fontWeight:700 }}>→</span>
            </div>
            <span style={{ fontSize:12, color:"#374151", fontWeight:500 }}>{q.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ s, navigate }) {
  return (
    <div onClick={() => navigate(s.path)}
      style={{ background:"#fff", borderRadius:14, border:"1px solid #e5e7eb", padding:"22px 20px 18px", cursor:"pointer", display:"flex", flexDirection:"column", gap:14, transition:"box-shadow .15s, transform .15s", boxShadow:"0 1px 3px rgba(0,0,0,.04)" }}
      onMouseEnter={e=>{ e.currentTarget.style.boxShadow="0 4px 16px rgba(37,99,235,.10)"; e.currentTarget.style.transform="translateY(-2px)"; }}
      onMouseLeave={e=>{ e.currentTarget.style.boxShadow="0 1px 3px rgba(0,0,0,.04)"; e.currentTarget.style.transform="translateY(0)"; }}
    >
      <div style={{ display:"flex", alignItems:"flex-start", justifyContent:"space-between" }}>
        <div>
          <div style={{ fontSize:30, fontWeight:700, color:"#111827", lineHeight:1 }}>{s.value}</div>
          <div style={{ fontSize:13, color:"#6b7280", fontWeight:500, marginTop:4 }}>{s.label}</div>
        </div>
        <div style={{ width:42, height:42, borderRadius:11, background:s.bg, display:"flex", alignItems:"center", justifyContent:"center" }}>
          <span style={{ fontSize:20, color:s.color, fontWeight:700 }}>#</span>
        </div>
      </div>
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <span style={{ fontSize:12, fontWeight:500, color:s.trendColor }}>{s.trend}</span>
        <span style={{ fontSize:11, color:"#2563eb", fontWeight:500 }}>View →</span>
      </div>
    </div>
  );
}
