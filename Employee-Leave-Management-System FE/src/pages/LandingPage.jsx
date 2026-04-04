import { useNavigate } from "react-router-dom";

export default function LandingPage() {
  const navigate = useNavigate();

  const S = {
    page:      { minHeight:"100vh", background:"#f5f6fa", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", padding:"40px 20px", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    brandIcon: { width:60, height:60, background:"#2563eb", borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 16px" },
    cards:     { display:"grid", gridTemplateColumns:"1fr 1fr", gap:20, width:"100%", maxWidth:580 },
    card:      { background:"#2563eb", borderRadius:20, padding:"36px 28px", textAlign:"center", cursor:"pointer", boxShadow:"0 8px 32px rgba(37,99,235,.3)", transition:"all .2s" },
    cardIcon:  { width:64, height:64, background:"rgba(255,255,255,.18)", borderRadius:16, display:"flex", alignItems:"center", justifyContent:"center", margin:"0 auto 18px" },
    cardBtn:   { width:"100%", padding:11, background:"#fff", color:"#2563eb", border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" },
    feat:      { display:"flex", alignItems:"center", gap:8, fontSize:12, color:"rgba(255,255,255,.85)" },
  };

  const ic = { width:28, height:28, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" };
  const checkIc = { width:13, height:13, stroke:"rgba(255,255,255,.9)", fill:"none", strokeWidth:2.5, strokeLinecap:"round", strokeLinejoin:"round", flexShrink:0 };

  const CARDS = [
    {
      title:    "Admin",
      desc:     "Manage the entire leave system",
      path:     "/admin/login",
      btnLabel: "Login as Admin →",
      icon:     <svg style={ic} viewBox="0 0 24 24"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>,
      features: ["Approve / reject leaves", "Manage employees", "View analytics & charts"],
    },
    {
      title:    "Employee",
      desc:     "Access your leave dashboard",
      path:     "/employee/login",
      btnLabel: "Login as Employee →",
      icon:     <svg style={ic} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
      features: ["Apply for leaves", "Track leave status", "View leave balance"],
    },
  ];

  return (
    <div style={S.page}>

      {/* Brand */}
      <div style={{ textAlign:"center", marginBottom:48 }}>
        <div style={S.brandIcon}>
          <svg style={{ width:28, height:28, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
            <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </div>
        <h1 style={{ fontSize:26, fontWeight:700, color:"#111827", marginBottom:6 }}>Employee Leave Management</h1>
        <p style={{ fontSize:14, color:"#9ca3af" }}>Select your role to continue</p>
      </div>

      {/* Role Cards */}
      <div style={S.cards}>
        {CARDS.map(c => (
          <div key={c.title} style={S.card}
            onMouseEnter={e => { e.currentTarget.style.transform="translateY(-4px)"; e.currentTarget.style.boxShadow="0 16px 48px rgba(37,99,235,.4)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform="none";             e.currentTarget.style.boxShadow="0 8px 32px rgba(37,99,235,.3)";  }}
          >
            <div style={S.cardIcon}>{c.icon}</div>
            <h2 style={{ fontSize:18, fontWeight:700, color:"#fff", marginBottom:8 }}>{c.title}</h2>
            <p style={{ fontSize:12, color:"rgba(255,255,255,.75)", lineHeight:1.6, marginBottom:18 }}>{c.desc}</p>

            {/* Feature list */}
            <div style={{ display:"flex", flexDirection:"column", gap:8, marginBottom:22, textAlign:"left" }}>
              {c.features.map(f => (
                <div key={f} style={S.feat}>
                  <svg style={checkIc} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                  {f}
                </div>
              ))}
            </div>

            <button
              onClick={() => navigate(c.path)}
              style={S.cardBtn}
              onMouseEnter={e => e.currentTarget.style.background="#eff6ff"}
              onMouseLeave={e => e.currentTarget.style.background="#fff"}
            >
              {c.btnLabel}
            </button>
          </div>
        ))}
      </div>

      <p style={{ marginTop:32, fontSize:12, color:"#9ca3af" }}>
        Employee Leave Management System © 2026
      </p>
    </div>
  );
}