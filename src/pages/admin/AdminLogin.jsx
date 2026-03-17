import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

export default function AdminLogin() {
  const [email,    setEmail   ] = useState("admin@company.com");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [error,    setError   ] = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleLogin = () => {
    if (email === "admin@company.com" && password === "admin123") {
      login({ name:"Admin", email, role:"admin" });
      navigate("/admin/dashboard");
    } else {
      setError(true);
      setTimeout(() => setError(false), 3000);
    }
  };

  const S = {
    root:   { display:"flex", minHeight:"100vh", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    left:   { flex:1, background:"#2563eb", display:"flex", flexDirection:"column", justifyContent:"center", alignItems:"flex-start", padding:"48px 40px", position:"relative", overflow:"hidden" },
    right:  { flex:1.1, background:"#fff", display:"flex", flexDirection:"column", justifyContent:"center", padding:"48px 44px" },
    inp:    { width:"100%", padding:"10px 12px 10px 38px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:14, color:"#111827", outline:"none", fontFamily:"inherit" },
    btnLogin: { width:"100%", padding:11, background:"#2563eb", color:"#fff", border:"none", borderRadius:9, fontSize:15, fontWeight:500, cursor:"pointer", fontFamily:"inherit" },
  };

  return (
    <div style={S.root}>
      {/* Left */}
      <div style={S.left}>
        <div style={{ width:48, height:48, background:"rgba(255,255,255,.18)", borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:24 }}>
          <svg style={{ width:26, height:26, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
            <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </div>
        <h1 style={{ fontSize:26, fontWeight:500, color:"#fff", lineHeight:1.3, marginBottom:12 }}>Employee Leave<br/>Management System</h1>
        <p style={{ fontSize:14, color:"rgba(255,255,255,.72)", lineHeight:1.7, maxWidth:260 }}>Streamline leave requests, approvals, and workforce planning in one place.</p>
        <div style={{ marginTop:36, display:"flex", flexDirection:"column", gap:12 }}>
          {["Manage employee leave requests","Real-time approval dashboard","Analytics & leave reports","Email notification system"].map(f => (
            <div key={f} style={{ display:"flex", alignItems:"center", gap:10, fontSize:13, color:"rgba(255,255,255,.85)" }}>
              <div style={{ width:8, height:8, borderRadius:"50%", background:"rgba(255,255,255,.5)" }}/>
              {f}
            </div>
          ))}
        </div>
      </div>

      {/* Right */}
      <div style={S.right}>
        <div style={{ fontSize:12, color:"#2563eb", fontWeight:500, letterSpacing:.5, marginBottom:8 }}>ADMIN PORTAL</div>
        <h2 style={{ fontSize:22, fontWeight:500, color:"#111827", marginBottom:6 }}>Welcome back</h2>
        <p style={{ fontSize:14, color:"#9ca3af", marginBottom:32 }}>Sign in to your admin account to continue</p>

        {error && (
          <div style={{ background:"#fef2f2", border:"1px solid #fecaca", color:"#b91c1c", borderRadius:9, fontSize:13, padding:"9px 12px", marginBottom:16, display:"flex", alignItems:"center", gap:8 }}>
            <svg style={{ width:16, height:16, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round" }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            Invalid email or password.
          </div>
        )}

        <div style={{ marginBottom:18 }}>
          <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#6b7280", marginBottom:6 }}>Email address</label>
          <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
            <svg style={{ position:"absolute", left:12, width:16, height:16, stroke:"#9ca3af", fill:"none", strokeWidth:2, strokeLinecap:"round" }} viewBox="0 0 24 24"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/></svg>
            <input style={S.inp} type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="admin@company.com"/>
          </div>
        </div>

        <div style={{ marginBottom:18 }}>
          <label style={{ display:"block", fontSize:13, fontWeight:500, color:"#6b7280", marginBottom:6 }}>Password</label>
          <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
            <svg style={{ position:"absolute", left:12, width:16, height:16, stroke:"#9ca3af", fill:"none", strokeWidth:2, strokeLinecap:"round" }} viewBox="0 0 24 24"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            <input style={S.inp} type={showPass?"text":"password"} value={password} onChange={e=>setPassword(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleLogin()} placeholder="Enter your password"/>
            <button onClick={()=>setShowPass(!showPass)} style={{ position:"absolute", right:10, background:"none", border:"none", cursor:"pointer", color:"#9ca3af", padding:4, display:"flex", alignItems:"center" }}>
              <svg style={{ width:16, height:16, stroke:"currentColor", fill:"none", strokeWidth:2 }} viewBox="0 0 24 24">
                {showPass ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></> : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>}
              </svg>
            </button>
          </div>
        </div>

        <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:24 }}>
          <label style={{ display:"flex", alignItems:"center", gap:7, fontSize:13, color:"#6b7280", cursor:"pointer" }}>
            <input type="checkbox" defaultChecked style={{ accentColor:"#2563eb" }}/> Remember me
          </label>
          <span style={{ fontSize:13, color:"#2563eb", fontWeight:500, cursor:"pointer" }}>Forgot password?</span>
        </div>

        <button style={S.btnLogin} onClick={handleLogin}>Sign in to Dashboard</button>

        <div style={{ display:"flex", alignItems:"center", gap:12, margin:"20px 0", fontSize:12, color:"#9ca3af" }}>
          <div style={{ flex:1, height:1, background:"#e5e7eb" }}/> or use demo credentials <div style={{ flex:1, height:1, background:"#e5e7eb" }}/>
        </div>

        <div style={{ display:"flex", gap:8 }}>
          {[["Email","admin@company.com"],["Password","admin123"]].map(([l,v])=>(
            <div key={l} style={{ flex:1, padding:"8px 10px", border:"1px solid #e5e7eb", borderRadius:9, fontSize:12, color:"#6b7280", textAlign:"center" }}>
              <strong style={{ display:"block", fontSize:13, color:"#111827", fontWeight:500, marginBottom:2 }}>{v}</strong>{l}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
