import { useState } from "react";
import { useAuth } from "../../context/AuthContext";

const LEAVE_ALLOCATION = [
  { type:"Casual Leave",  total:10, used:3,  color:"#2563eb", bg:"#eff6ff" },
  { type:"Sick Leave",    total:10, used:1,  color:"#9333ea", bg:"#f3e8ff" },
  { type:"Earned Leave",  total:15, used:5,  color:"#16a34a", bg:"#dcfce7" },
  { type:"Study Leave",   total:30, used:5,  color:"#b45309", bg:"#fef9c3" },
];

function Toast({ show, message }) {
  return (
    <div style={{ position:"fixed", bottom:20, right:20, background:"#111827", color:"#fff", fontSize:12, fontWeight:500, padding:"10px 16px", borderRadius:10, zIndex:300, display:"flex", alignItems:"center", gap:8, opacity:show?1:0, transform:show?"translateY(0)":"translateY(6px)", transition:"all .3s", pointerEvents:"none" }}>
      <svg style={{ width:13, height:13, stroke:"#4ade80", strokeWidth:2.5, fill:"none", strokeLinecap:"round" }} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
      {message}
    </div>
  );
}

export default function EmployeeProfile() {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [toast,   setToast  ] = useState({ show:false, message:"" });
  const [form,    setForm   ] = useState({
    name:  user?.name  || "JP",
    email: user?.email || "jp@gmail.com",
    phone: user?.phone || "9952649690",
    dept:  "Computer Science",
    role:  "Employee",
    city:  "Warangal",
    address: "Flat 12, Main Road",
  });
  const [draft, setDraft] = useState({ ...form });

  const showToast = (msg) => {
    setToast({ show:true, message:msg });
    setTimeout(() => setToast(t=>({...t,show:false})), 3000);
  };

  const handleSave = () => {
    setForm({ ...draft });
    setEditing(false);
    showToast("Profile updated successfully");
  };

  const handleCancel = () => {
    setDraft({ ...form });
    setEditing(false);
  };

  const S = {
    page:  { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card:  { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
    label: { fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:4, display:"block" },
    val:   { fontSize:13, fontWeight:500, color:"#111827" },
    inp:   { width:"100%", padding:"9px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", boxSizing:"border-box" },
    sel:   { width:"100%", padding:"9px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer", boxSizing:"border-box" },
    field: { marginBottom:16 },
    row:   { display:"grid", gridTemplateColumns:"1fr 1fr", gap:16 },
  };

  const ini = (n) => n?.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) || "EM";
  const totalRemaining = LEAVE_ALLOCATION.reduce((s,l)=>s+(l.total-l.used),0);

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={{ marginBottom:22 }}>
        <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>My Profile</h1>
        <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>View and manage your personal details and leave allocation</p>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 360px", gap:18, alignItems:"start" }}>

        {/* ── LEFT: Profile Details ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Profile card */}
          <div style={{ ...S.card, padding:"24px 28px" }}>

            {/* Avatar + name row */}
            <div style={{ display:"flex", alignItems:"center", gap:18, marginBottom:24, paddingBottom:20, borderBottom:"1px solid #f3f4f6" }}>
              <div style={{ width:72, height:72, borderRadius:"50%", background:"#2563eb", display:"flex", alignItems:"center", justifyContent:"center", fontSize:24, fontWeight:700, color:"#fff", flexShrink:0 }}>
                {ini(form.name)}
              </div>
              <div style={{ flex:1 }}>
                <div style={{ fontSize:20, fontWeight:700, color:"#111827" }}>{form.name}</div>
                <div style={{ fontSize:13, color:"#9ca3af", marginTop:2 }}>{form.email}</div>
                <div style={{ marginTop:8, display:"flex", gap:8 }}>
                  <span style={{ background:"#dcfce7", color:"#16a34a", fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:20 }}>Active</span>
                  <span style={{ background:"#eff6ff", color:"#2563eb", fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:20 }}>{form.role}</span>
                </div>
              </div>
              {!editing && (
                <button onClick={()=>setEditing(true)}
                  style={{ padding:"8px 18px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:9, fontSize:13, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:7, flexShrink:0 }}>
                  <svg style={{ width:13, height:13, stroke:"#2563eb", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                  Edit Profile
                </button>
              )}
            </div>

            {/* EMPLOYEE DETAILS section */}
            <div style={{ fontSize:12, fontWeight:600, color:"#9ca3af", letterSpacing:".5px", marginBottom:16 }}>EMPLOYEE DETAILS</div>

            {editing ? (
              <>
                <div style={S.row}>
                  <div style={S.field}>
                    <label style={S.label}>FULL NAME</label>
                    <input style={S.inp} value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/>
                  </div>
                  <div style={S.field}>
                    <label style={S.label}>EMAIL</label>
                    <input style={S.inp} type="email" value={draft.email} onChange={e=>setDraft({...draft,email:e.target.value})}/>
                  </div>
                </div>
                <div style={S.row}>
                  <div style={S.field}>
                    <label style={S.label}>PHONE</label>
                    <input style={S.inp} type="tel" value={draft.phone} onChange={e=>setDraft({...draft,phone:e.target.value})}/>
                  </div>
                  <div style={S.field}>
                    <label style={S.label}>DEPARTMENT</label>
                    <select style={S.sel} value={draft.dept} onChange={e=>setDraft({...draft,dept:e.target.value})}>
                      {["Computer Science","AI & DS","Electronics","HR","Transport","Finance"].map(d=><option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div style={S.row}>
                  <div style={S.field}>
                    <label style={S.label}>CITY</label>
                    <input style={S.inp} value={draft.city} onChange={e=>setDraft({...draft,city:e.target.value})}/>
                  </div>
                  <div style={S.field}>
                    <label style={S.label}>ADDRESS</label>
                    <input style={S.inp} value={draft.address} onChange={e=>setDraft({...draft,address:e.target.value})}/>
                  </div>
                </div>
                <div style={{ display:"flex", gap:10, justifyContent:"flex-end", marginTop:8 }}>
                  <button onClick={handleCancel} style={{ padding:"9px 20px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:9, fontSize:13, fontWeight:500, cursor:"pointer" }}>Cancel</button>
                  <button onClick={handleSave}   style={{ padding:"9px 20px", background:"#2563eb", color:"#fff", border:"none", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer" }}>Save Changes</button>
                </div>
              </>
            ) : (
              <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
                {[
                  ["FULL NAME",   form.name],
                  ["EMAIL",       form.email],
                  ["PHONE",       form.phone],
                  ["DEPARTMENT",  form.dept],
                  ["ROLE",        form.role],
                  ["CITY",        form.city],
                  ["ADDRESS",     form.address],
                  ["STATUS",      "Active"],
                ].map(([l,v])=>(
                  <div key={l} style={{ background:"#f9fafb", borderRadius:10, padding:"11px 13px" }}>
                    <div style={S.label}>{l}</div>
                    <div style={S.val}>{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Change password card */}
          <div style={{ ...S.card, padding:"20px 28px" }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:4 }}>Password & Security</div>
            <div style={{ fontSize:12, color:"#9ca3af", marginBottom:14 }}>Update your password to keep your account secure</div>
            <div style={S.row}>
              <div style={S.field}>
                <label style={S.label}>CURRENT PASSWORD</label>
                <input style={S.inp} type="password" placeholder="••••••••"/>
              </div>
              <div style={S.field}>
                <label style={S.label}>NEW PASSWORD</label>
                <input style={S.inp} type="password" placeholder="••••••••"/>
              </div>
            </div>
            <div style={{ display:"flex", justifyContent:"flex-end" }}>
              <button onClick={()=>showToast("Password updated successfully")}
                style={{ padding:"9px 20px", background:"#2563eb", color:"#fff", border:"none", borderRadius:9, fontSize:13, fontWeight:600, cursor:"pointer" }}>
                Update Password
              </button>
            </div>
          </div>

        </div>

        {/* ── RIGHT: Leave Allocation ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:16 }}>

          {/* Total balance card */}
          <div style={{ background:"#2563eb", borderRadius:14, padding:"20px 22px", color:"#fff", display:"flex", alignItems:"center", gap:16 }}>
            <div style={{ width:54, height:54, background:"rgba(255,255,255,.2)", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <svg style={{ width:24, height:24, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
                <rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize:28, fontWeight:700 }}>{totalRemaining}</div>
              <div style={{ fontSize:13, color:"rgba(255,255,255,.8)" }}>Total Days Remaining</div>
              <div style={{ fontSize:11, color:"rgba(255,255,255,.6)", marginTop:2 }}>Across all leave types</div>
            </div>
          </div>

          {/* Leave Allocation */}
          <div style={{ ...S.card, padding:"20px 22px" }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:16 }}>Leave Allocation</div>
            {LEAVE_ALLOCATION.map(l => (
              <div key={l.type} style={{ marginBottom:18 }}>
                <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:6 }}>
                  <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                    <div style={{ width:8, height:8, borderRadius:"50%", background:l.color }}/>
                    <span style={{ fontSize:13, fontWeight:500, color:"#374151" }}>{l.type}</span>
                  </div>
                  <span style={{ fontSize:12, color:"#6b7280" }}>
                    <strong style={{ color:"#111827", fontSize:14 }}>{l.total-l.used}</strong> / {l.total}
                  </span>
                </div>
                <div style={{ background:"#f3f4f6", borderRadius:20, height:8, overflow:"hidden" }}>
                  <div style={{ height:"100%", borderRadius:20, background:l.color, width:`${((l.total-l.used)/l.total)*100}%`, transition:"width .4s" }}/>
                </div>
                <div style={{ display:"flex", justifyContent:"space-between", marginTop:4 }}>
                  <span style={{ fontSize:10, color:"#9ca3af" }}>Used: {l.used} days</span>
                  <span style={{ fontSize:10, color:"#9ca3af" }}>Remaining: {l.total-l.used} days</span>
                </div>
              </div>
            ))}
          </div>

          {/* Per-type breakdown */}
          <div style={{ ...S.card, padding:"20px 22px" }}>
            <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:14 }}>Balance Breakdown</div>
            {LEAVE_ALLOCATION.map(l => (
              <div key={l.type} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"10px 12px", borderRadius:10, background:l.bg, marginBottom:8 }}>
                <div>
                  <div style={{ fontSize:12, fontWeight:600, color:l.color }}>{l.type}</div>
                  <div style={{ fontSize:10, color:l.color, opacity:.8, marginTop:1 }}>{l.total} days allocated</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <div style={{ fontSize:20, fontWeight:700, color:l.color }}>{l.total-l.used}</div>
                  <div style={{ fontSize:10, color:l.color, opacity:.8 }}>remaining</div>
                </div>
              </div>
            ))}
          </div>

        </div>
      </div>

      <Toast show={toast.show} message={toast.message}/>
    </div>
  );
}