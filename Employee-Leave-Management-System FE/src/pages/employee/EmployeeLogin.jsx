import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { loginEmployee, registerEmployee } from "../../api/employeeApi";

const DEPARTMENTS = ["Computer Science","AI & DS","Electronics","HR","Transport","Finance"];

export default function EmployeeLogin() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [tab,      setTab     ] = useState("login");
  const [lEmail,   setLEmail  ] = useState("");
  const [lPass,    setLPass   ] = useState("");
  const [lShowPw,  setLShowPw ] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loginErr, setLoginErr] = useState(false);
  const [pending,  setPending ] = useState(false);

  const [form,     setForm    ] = useState({ name:"", email:"", phone:"", dept:"", city:"", address:"", password:"" });
  const [rShowPw,  setRShowPw ] = useState(false);
  const [regErr,   setRegErr  ] = useState("");
  const [regOk,    setRegOk   ] = useState(false);

  const set = (k, v) => setForm(f => ({...f, [k]:v}));

  const switchTab = (t) => {
    setTab(t);
    setLoginErr(false); setPending(false);
    setRegErr(""); setRegOk(false);
  };
/*login*/
  const handleLogin = async () => {
  setLoginErr(false); setPending(false);
  try {
    const res = await loginEmployee(lEmail, lPass);
    const emp = res.data;
    // ✅ Save ALL fields from backend response
    login({
      id:         emp.id,
      name:       emp.name,
      email:      emp.email,
      phone:      emp.phone,
      department: emp.department,
      city:       emp.city,
      address:    emp.address,
      role:       emp.role || "employee",
    });
    navigate("/employee/dashboard");
  } catch (err) {
    const msg = err.response?.data?.error || "";
    if (msg.toLowerCase().includes("not verified") || msg.toLowerCase().includes("pending")) {
      setPending(true);
    } else {
      setLoginErr(true);
      setTimeout(() => setLoginErr(false), 3000);
    }
  }
};
  /* ── Register ── */
  const handleRegister = async () => {
    setRegErr(""); setRegOk(false);
    const { name, email, phone, dept, city, address, password } = form;
    if (!name||!email||!phone||!dept||!city||!address||!password) {
      setRegErr("Please fill all required fields"); return;
    }
    if (password.length < 6) {
      setRegErr("Password must be at least 6 characters"); return;
    }
    try {
      await registerEmployee({
        name,
        email,
        password,
        phone,
        department: dept,
        city,
        address,
      });
      setRegOk(true);
      setTimeout(() => { setRegOk(false); switchTab("login"); }, 2500);
    } catch (err) {
      const msg = err.response?.data?.error || "Registration failed. Try again.";
      setRegErr(msg);
    }
  };

  const S = {
    page:  { display:"flex", minHeight:"100vh", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    left:  { width:"42%", background:"linear-gradient(160deg,#1e3a8a 0%,#2563eb 100%)", display:"flex", flexDirection:"column", justifyContent:"center", padding:"48px 40px", position:"relative", overflow:"hidden" },
    right: { flex:1, background:"#fff", display:"flex", alignItems:"center", justifyContent:"center", padding:"40px 48px" },
    inp:   { width:"100%", padding:"10px 13px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", boxSizing:"border-box" },
    sel:   { width:"100%", padding:"10px 13px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer", boxSizing:"border-box" },
    label: { display:"block", fontSize:12, fontWeight:500, color:"#374151", marginBottom:6 },
    field: { marginBottom:14 },
    row:   { display:"grid", gridTemplateColumns:"1fr 1fr", gap:14, marginBottom:0 },
    btn:   { width:"100%", padding:12, background:"#2563eb", color:"#fff", border:"none", borderRadius:10, fontSize:14, fontWeight:600, cursor:"pointer", marginBottom:18 },
  };

  const EyeIcon = ({ show }) => (
    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      {show
        ? <><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94"/><line x1="1" y1="1" x2="23" y2="23"/></>
        : <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>}
    </svg>
  );

  return (
    <div style={S.page}>

      {/* ── LEFT PANEL ── */}
      <div style={S.left}>
        {/* Decorative circles */}
        <div style={{ position:"absolute", top:-60, right:-60, width:220, height:220, background:"rgba(255,255,255,.06)", borderRadius:"50%" }}/>
        <div style={{ position:"absolute", bottom:-80, left:-40, width:280, height:280, background:"rgba(255,255,255,.04)", borderRadius:"50%" }}/>

        <div onClick={()=>navigate("/")} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, color:"rgba(255,255,255,.7)", cursor:"pointer", marginBottom:32, position:"relative" }}>
          <svg style={{ width:14, height:14, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
          Back to home
        </div>

        <div style={{ width:48, height:48, background:"rgba(255,255,255,.18)", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:24, position:"relative" }}>
          <svg style={{ width:22, height:22, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
            <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
          </svg>
        </div>

        <h1 style={{ fontSize:26, fontWeight:700, color:"#fff", lineHeight:1.25, marginBottom:12, position:"relative" }}>
          Employee Leave Management System
        </h1>
        <p style={{ fontSize:13, color:"rgba(255,255,255,.7)", lineHeight:1.7, marginBottom:28, position:"relative" }}>
          Apply for leaves, track your status and manage your profile — all in one place.
        </p>

        {["Apply and track leave requests","View your leave balance","Get real-time approval status","Download leave documents"].map(f => (
          <div key={f} style={{ display:"flex", alignItems:"center", gap:10, marginBottom:11, position:"relative" }}>
            <div style={{ width:7, height:7, background:"rgba(255,255,255,.5)", borderRadius:"50%", flexShrink:0 }}/>
            <span style={{ fontSize:12, color:"rgba(255,255,255,.8)" }}>{f}</span>
          </div>
        ))}
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={S.right}>
        <div style={{ width:"100%", maxWidth:400 }}>

          <div style={{ fontSize:11, fontWeight:700, color:"#2563eb", letterSpacing:".8px", marginBottom:8 }}>EMPLOYEE PORTAL</div>
          <h2 style={{ fontSize:26, fontWeight:700, color:"#111827", marginBottom:4 }}>
            {tab==="login" ? "Welcome back" : "Create account"}
          </h2>
          <p style={{ fontSize:13, color:"#9ca3af", marginBottom:24 }}>
            {tab==="login" ? "Sign in to your employee account" : "Register to join your company portal"}
          </p>

          {/* Tab toggle */}
          <div style={{ display:"flex", background:"#f3f4f6", borderRadius:10, padding:4, marginBottom:24 }}>
            {["login","register"].map(t => (
              <div key={t} onClick={() => switchTab(t)}
                style={{ flex:1, padding:"9px", textAlign:"center", fontSize:13, fontWeight:tab===t?600:500, color:tab===t?"#111827":"#6b7280", cursor:"pointer", borderRadius:7, background:tab===t?"#fff":"transparent", boxShadow:tab===t?"0 1px 4px rgba(0,0,0,.08)":"none", transition:"all .15s", textTransform:"capitalize" }}>
                {t}
              </div>
            ))}
          </div>

          {/* ── LOGIN ── */}
          {tab === "login" && (
            <>
              {loginErr && (
                <div style={{ background:"#fef2f2", border:"1px solid #fecaca", color:"#b91c1c", borderRadius:9, fontSize:12, padding:"9px 12px", marginBottom:14, display:"flex", alignItems:"center", gap:7 }}>
                  <svg style={{ width:13, height:13, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  Invalid email or password. Please try again.
                </div>
              )}
              {pending && (
                <div style={{ background:"#fef9c3", border:"1px solid #fde047", borderRadius:9, fontSize:12, color:"#854d0e", padding:"10px 13px", marginBottom:14, lineHeight:1.6 }}>
                  ⏳ Your account is pending admin verification. You'll be notified once approved.
                </div>
              )}

              <div style={S.field}>
                <label style={S.label}>Email address</label>
                <input style={S.inp} type="email" placeholder="your@email.com" value={lEmail} onChange={e=>setLEmail(e.target.value)}/>
              </div>
              <div style={S.field}>
                <label style={S.label}>Password</label>
                <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
                  <input style={{...S.inp, paddingRight:40}} type={lShowPw?"text":"password"} placeholder="Enter your password" value={lPass} onChange={e=>setLPass(e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleLogin()}/>
                  <button onClick={()=>setLShowPw(!lShowPw)} style={{ position:"absolute", right:11, background:"none", border:"none", cursor:"pointer", color:"#9ca3af", display:"flex", alignItems:"center" }}>
                    <EyeIcon show={lShowPw}/>
                  </button>
                </div>
              </div>

              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:20 }}>
                <label style={{ display:"flex", alignItems:"center", gap:7, fontSize:12, color:"#6b7280", cursor:"pointer" }}>
                  <input type="checkbox" checked={remember} onChange={e=>setRemember(e.target.checked)} style={{ accentColor:"#2563eb", width:14, height:14 }}/> Remember me
                </label>
                <span style={{ fontSize:12, color:"#2563eb", cursor:"pointer", fontWeight:500 }}>Forgot password?</span>
              </div>

              <button style={S.btn} onClick={handleLogin}>Sign in to Dashboard</button>

              <div style={{ textAlign:"center", fontSize:12, color:"#9ca3af", marginBottom:14 }}>or use demo credentials</div>
              <div style={{ background:"#f8faff", border:"1px solid #e0eaff", borderRadius:10, padding:"12px 14px", display:"flex", gap:10 }}>
                <div style={{ flex:1, textAlign:"center" }}>
                  <div style={{ fontSize:12, fontWeight:600, color:"#2563eb" }}>jp@gmail.com</div>
                  <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>Email</div>
                </div>
                <div style={{ width:1, background:"#e0eaff" }}/>
                <div style={{ flex:1, textAlign:"center" }}>
                  <div style={{ fontSize:12, fontWeight:600, color:"#2563eb" }}>123456</div>
                  <div style={{ fontSize:10, color:"#9ca3af", marginTop:1 }}>Password</div>
                </div>
              </div>
            </>
          )}

          {/* ── REGISTER ── */}
          {tab === "register" && (
            <>
              {regErr && (
                <div style={{ background:"#fef2f2", border:"1px solid #fecaca", color:"#b91c1c", borderRadius:9, fontSize:12, padding:"9px 12px", marginBottom:14, display:"flex", alignItems:"center", gap:7 }}>
                  <svg style={{ width:13, height:13, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  {regErr}
                </div>
              )}
              {regOk && (
                <div style={{ background:"#f0fdf4", border:"1px solid #bbf7d0", color:"#166534", borderRadius:9, fontSize:12, padding:"9px 12px", marginBottom:14, display:"flex", alignItems:"center", gap:7 }}>
                  <svg style={{ width:13, height:13, stroke:"#16a34a", fill:"none", strokeWidth:2.5, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
                  Registration submitted! Awaiting admin verification.
                </div>
              )}

              <div style={S.row}>
                <div style={S.field}><label style={S.label}>Full Name *</label><input style={S.inp} placeholder="John Doe" value={form.name} onChange={e=>set("name",e.target.value)}/></div>
                <div style={S.field}><label style={S.label}>Email *</label><input style={S.inp} type="email" placeholder="john@email.com" value={form.email} onChange={e=>set("email",e.target.value)}/></div>
              </div>
              <div style={S.row}>
                <div style={S.field}><label style={S.label}>Phone *</label><input style={S.inp} type="tel" placeholder="9876543210" value={form.phone} onChange={e=>set("phone",e.target.value)}/></div>
                <div style={S.field}><label style={S.label}>Department *</label>
                  <select style={S.sel} value={form.dept} onChange={e=>set("dept",e.target.value)}>
                    <option value="">Select department</option>
                    {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
                  </select>
                </div>
              </div>
              <div style={S.row}>
                <div style={S.field}><label style={S.label}>City *</label><input style={S.inp} placeholder="Hyderabad" value={form.city} onChange={e=>set("city",e.target.value)}/></div>
                <div style={S.field}><label style={S.label}>Address *</label><input style={S.inp} placeholder="Flat 12, MG Road" value={form.address} onChange={e=>set("address",e.target.value)}/></div>
              </div>
              <div style={S.field}>
                <label style={S.label}>Password *</label>
                <div style={{ position:"relative", display:"flex", alignItems:"center" }}>
                  <input style={{...S.inp, paddingRight:40}} type={rShowPw?"text":"password"} placeholder="Minimum 6 characters" value={form.password} onChange={e=>set("password",e.target.value)} onKeyDown={e=>e.key==="Enter"&&handleRegister()}/>
                  <button onClick={()=>setRShowPw(!rShowPw)} style={{ position:"absolute", right:11, background:"none", border:"none", cursor:"pointer", color:"#9ca3af", display:"flex", alignItems:"center" }}>
                    <EyeIcon show={rShowPw}/>
                  </button>
                </div>
              </div>

              <button style={S.btn} onClick={handleRegister}>Submit Registration</button>
              <div style={{ textAlign:"center", fontSize:12, color:"#9ca3af" }}>
                After registration, wait for admin to verify your account before logging in.
              </div>
            </>
          )}

        </div>
      </div>
    </div>
  );
}