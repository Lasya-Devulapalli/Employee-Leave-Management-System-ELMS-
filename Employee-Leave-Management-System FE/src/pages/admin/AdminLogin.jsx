import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { loginAdmin } from "../../api/adminApi";

export default function AdminLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email,    setEmail   ] = useState("");
  const [password, setPassword] = useState("");
  const [showPw,   setShowPw  ] = useState(false);
  const [error,    setError   ] = useState("");
  const [loading,  setLoading ] = useState(false);

  const handleLogin = async () => {
    setError("");
    if (!email || !password) { setError("Please enter email and password"); return; }
    setLoading(true);
    try {
      const res   = await loginAdmin(email, password);
      const admin = res.data;
      login({ id:admin.id, name:admin.name, email:admin.email, phone:admin.phone, role:"admin" });
      navigate("/admin/dashboard");
    } catch (err) {
      setError(err.response?.data?.error || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  const EyeIcon = ({ show }) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {show
        ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></>
        : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>}
    </svg>
  );

  const S = {
    page:  { display:"flex", minHeight:"100vh", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    left:  { width:"42%", background:"linear-gradient(160deg,#1e3a8a 0%,#2563eb 100%)", display:"flex", flexDirection:"column", justifyContent:"center", padding:"48px 40px", position:"relative", overflow:"hidden" },
    right: { flex:1, background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 48px" },
    inp:   { width:"100%", padding:"10px 13px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", boxSizing:"border-box" },
    label: { display:"block", fontSize:12, fontWeight:500, color:"#374151", marginBottom:6 },
    field: { marginBottom:16 },
    btn:   { width:"100%", padding:12, background:loading?"#9ca3af":"#2563eb", color:"#fff", border:"none", borderRadius:10, fontSize:14, fontWeight:600, cursor:loading?"not-allowed":"pointer", marginBottom:18 },
  };

  return (
    <div style={S.page}>

      {/* ── LEFT PANEL ── */}
      <div style={S.left}>
        <div style={{ position:"absolute", top:-60, right:-60, width:220, height:220, background:"rgba(255,255,255,.06)", borderRadius:"50%" }}/>
        <div style={{ position:"absolute", bottom:-80, left:-40, width:280, height:280, background:"rgba(255,255,255,.04)", borderRadius:"50%" }}/>

        <div onClick={()=>navigate("/")} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, color:"rgba(255,255,255,.7)", cursor:"pointer", marginBottom:32, position:"relative" }}>
          <svg style={{ width:14, height:14, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
          Back to home
        </div>

        <div style={{ width:52, height:52, background:"rgba(255,255,255,.18)", borderRadius:14, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:24, position:"relative" }}>
          <svg style={{ width:24, height:24, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
            <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
          </svg>
        </div>

        <h1 style={{ fontSize:26, fontWeight:700, color:"#fff", lineHeight:1.25, marginBottom:12, position:"relative" }}>
          Admin Portal
        </h1>
        <p style={{ fontSize:13, color:"rgba(255,255,255,.7)", lineHeight:1.7, marginBottom:28, position:"relative" }}>
          Manage employees, approve leave requests, and monitor your organization — all from one place.
        </p>

        {["Verify employee registrations","Approve or reject leave requests","View department analytics","Monitor leave calendar"].map(f => (
          <div key={f} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:11, position:"relative" }}>
            <div style={{ width:7, height:7, background:"rgba(255,255,255,.5)", borderRadius:"50%", flexShrink:0 }}/>
            <span style={{ fontSize:12, color:"rgba(255,255,255,.8)" }}>{f}</span>
          </div>
        ))}
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={S.right}>
        <div style={{ width:"100%", maxWidth:380 }}>

          <div style={{ fontSize:11, fontWeight:700, color:"#2563eb", letterSpacing:".8px", marginBottom:8 }}>ADMIN PORTAL</div>
          <h2 style={{ fontSize:26, fontWeight:700, color:"#111827", marginBottom:4 }}>Welcome back</h2>
          <p style={{ fontSize:13, color:"#9ca3af", marginBottom:28 }}>Sign in to your admin account</p>

          {error && (
            <div style={{ background:"#fef2f2", border:"1px solid #fecaca", color:"#b91c1c", borderRadius:9, fontSize:12, padding:"10px 13px", marginBottom:16, display:"flex", alignItems:"center", gap:8 }}>
              <svg style={{ width:13, height:13, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round", flexShrink:0 }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {error}
            </div>
          )}

          <div style={S.field}>
            <label style={S.label}>Email address</label>
            <input style={S.inp} type="email" placeholder="admin@company.com"
              value={email} onChange={e=>setEmail(e.target.value)}
              onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
          </div>

          <div style={S.field}>
            <label style={S.label}>Password</label>
            <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
              <input style={{...S.inp, paddingRight:40}} type={showPw?"text":"password"}
                placeholder="Enter your password"
                value={password} onChange={e=>setPassword(e.target.value)}
                onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
              <button onClick={()=>setShowPw(!showPw)} style={{ position:"absolute", right:11, background:"none", border:"none", cursor:"pointer", color:"#9ca3af", display:"flex", alignItems:"center" }}>
                <EyeIcon show={showPw}/>
              </button>
            </div>
          </div>

          <button style={S.btn} onClick={handleLogin} disabled={loading}>
            {loading ? "Signing in..." : "Sign in to Dashboard"}
          </button>

          {/* Demo credentials */}
          <div style={{ textAlign:"center", fontSize:12, color:"#9ca3af", marginBottom:12 }}>or use demo credentials</div>
          <div style={{ background:"#f8faff", border:"1px solid #e0eaff", borderRadius:10, padding:"12px 14px", display:"flex", gap:10, cursor:"pointer" }}
            onClick={() => { setEmail("admin@company.com"); setPassword("admin123"); }}>
            <div style={{ flex:1, textAlign:"center" }}>
              <div style={{ fontSize:12, fontWeight:600, color:"#2563eb" }}>admin@company.com</div>
              <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>Email</div>
            </div>
            <div style={{ width:1, background:"#e0eaff" }}/>
            <div style={{ flex:1, textAlign:"center" }}>
              <div style={{ fontSize:12, fontWeight:600, color:"#2563eb" }}>admin123</div>
              <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>Password</div>
            </div>
          </div>
          <div style={{ textAlign:"center", marginTop:10, fontSize:11, color:"#9ca3af" }}>
            Click the box above to auto-fill credentials
          </div>

        </div>
      </div>
    </div>
  );
}