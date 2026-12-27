import { useState, useEffect, useRef, useCallback } from "react";
import { getAllEmployees, verifyEmployee, declineEmployee, updateEmployee, deleteEmployee } from "../../api/employeeApi";

const REFRESH_INTERVAL = 30;
const AV_COLORS   = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2","#65a30d","#c026d3"];
const DEPARTMENTS = ["Computer Science","AI & DS","Electronics","HR","Transport","Finance"];
const ROLES       = ["Employee","Team Lead","Manager","HR"];

const ini = (n) => n?.split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2) || "?";
const getColor = (employees, id) => {
  const i = employees.findIndex(e => e.id === id);
  return AV_COLORS[Math.max(i, 0) % AV_COLORS.length];
};
const normalizeStatus = (s) => {
  if (!s) return "Pending";
  const m = { VERIFIED:"Verified", PENDING:"Pending", DECLINED:"Declined" };
  return m[s.toUpperCase()] || s;
};
const statusBadge = (s) => {
  const ns = normalizeStatus(s);
  return ns === "Verified" ? { background:"#dcfce7", color:"#16a34a", fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:20, display:"inline-block" }
       : ns === "Pending"  ? { background:"#fef9c3", color:"#854d0e", fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:20, display:"inline-block" }
       :                     { background:"#fee2e2", color:"#dc2626", fontSize:11, fontWeight:600, padding:"3px 10px", borderRadius:20, display:"inline-block" };
};

const S = {
  page:    { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  card:    { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  th:      { fontSize:11, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"10px 16px", borderBottom:"1px solid #f3f4f6", letterSpacing:".3px", background:"#f9fafb" },
  td:      { fontSize:13, color:"#374151", padding:"11px 16px", borderBottom:"1px solid #f9fafb", verticalAlign:"middle" },
  empAv:   { width:32, height:32, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:11, fontWeight:700, color:"#fff", flexShrink:0 },
  overlay: { position:"fixed", inset:0, background:"rgba(0,0,0,.4)", zIndex:100, display:"flex", alignItems:"center", justifyContent:"center", padding:20 },
  modal:   { background:"#fff", borderRadius:16, width:"100%", maxWidth:460, boxShadow:"0 20px 60px rgba(0,0,0,.18)", maxHeight:"90vh", overflowY:"auto" },
  inp:     { width:"100%", padding:"9px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", fontFamily:"inherit", boxSizing:"border-box" },
  sel:     { width:"100%", padding:"9px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer", boxSizing:"border-box" },
  btnGray: { padding:"7px 14px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  btnBlue: { padding:"7px 14px", background:"#2563eb", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  btnRed:  { padding:"7px 14px", background:"#dc2626", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
};

const btn = (label, onClick, bg, color, border) => (
  <button onClick={onClick} style={{ padding:"5px 11px", background:bg, color, border:`1px solid ${border}`, borderRadius:7, fontSize:11, fontWeight:600, cursor:"pointer", display:"inline-flex", alignItems:"center", gap:4 }}>
    {label}
  </button>
);

function Toast({ show, message, type }) {
  return (
    <div style={{ position:"fixed", bottom:20, right:20, background:"#111827", color:"#fff", fontSize:12, fontWeight:500, padding:"10px 16px", borderRadius:10, zIndex:300, display:"flex", alignItems:"center", gap:8, opacity:show?1:0, transform:show?"translateY(0)":"translateY(6px)", transition:"all .3s", pointerEvents:"none" }}>
      <svg style={{ width:13, height:13, strokeWidth:2.5, fill:"none", strokeLinecap:"round", stroke:type==="ok"?"#4ade80":"#f87171" }} viewBox="0 0 24 24">
        {type==="ok" ? <polyline points="20 6 9 17 4 12"/> : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
      </svg>
      {message}
    </div>
  );
}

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

function ViewModal({ emp, employees, onEdit, onClose }) {
  if (!emp) return null;
  const col = getColor(employees, emp.id);
  const ns  = normalizeStatus(emp.status);
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>{ns==="Pending" ? "Registration Details" : "Employee Profile"}</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280" }}>✕</button>
        </div>
        <div style={{ padding:"16px 22px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", gap:13 }}>
          <div style={{ width:52, height:52, borderRadius:"50%", background:col, display:"flex", alignItems:"center", justifyContent:"center", fontSize:17, fontWeight:700, color:"#fff", flexShrink:0 }}>{ini(emp.name)}</div>
          <div>
            <div style={{ fontSize:16, fontWeight:600, color:"#111827" }}>{emp.name}</div>
            <div style={{ fontSize:12, color:"#9ca3af", marginTop:2 }}>{emp.email}</div>
            <div style={{ marginTop:6, display:"flex", gap:6 }}>
              <span style={statusBadge(emp.status)}>{ns}</span>
              <span style={{ background:"#f3f4f6", color:"#374151", fontSize:11, fontWeight:500, padding:"3px 10px", borderRadius:20 }}>{emp.role || "Employee"}</span>
            </div>
          </div>
        </div>
        <div style={{ padding:"16px 22px", display:"grid", gridTemplateColumns:"1fr 1fr", gap:10 }}>
          {[["EMPLOYEE ID",`EMP-00${emp.id}`],["DEPARTMENT",emp.department||emp.dept||"—"],["PHONE",emp.phone||"—"],["ROLE",emp.role||"Employee"],["CITY",emp.city||"—"],["STATUS",ns]].map(([l,v])=>(
            <div key={l} style={{ background:"#f9fafb", borderRadius:9, padding:"10px 12px" }}>
              <div style={{ fontSize:10, fontWeight:600, color:"#9ca3af", letterSpacing:".4px", marginBottom:3 }}>{l}</div>
              <div style={{ fontSize:13, fontWeight:500, color:"#111827" }}>{v}</div>
            </div>
          ))}
        </div>
        {ns === "Pending" && (
          <div style={{ margin:"0 22px 14px", padding:"10px 13px", background:"#fef9c3", border:"1px solid #fde047", borderRadius:8, fontSize:12, color:"#854d0e" }}>
            ⚠ Verify this employee to enable editing and full access.
          </div>
        )}
        <div style={{ padding:"0 22px 20px", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button style={S.btnGray} onClick={onClose}>Close</button>
          {ns === "Verified" && <button style={S.btnBlue} onClick={() => { onClose(); onEdit(emp); }}>Edit Details</button>}
        </div>
      </div>
    </div>
  );
}

function EditModal({ emp, employees, onSave, onClose }) {
  const [form, setForm] = useState({ name:emp.name||"", email:emp.email||"", phone:emp.phone||"", dept:emp.department||emp.dept||"", role:emp.role||"Employee" });
  const col = getColor(employees, emp.id);
  return (
    <div style={S.overlay} onClick={onClose}>
      <div style={S.modal} onClick={e => e.stopPropagation()}>
        <div style={{ padding:"18px 22px 14px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Edit Employee</span>
          <button onClick={onClose} style={{ border:"none", background:"#f3f4f6", borderRadius:8, width:30, height:30, cursor:"pointer", fontSize:15, color:"#6b7280" }}>✕</button>
        </div>
        <div style={{ padding:"14px 22px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", gap:12 }}>
          <div style={{ width:40, height:40, borderRadius:"50%", background:col, display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", flexShrink:0 }}>{ini(form.name||emp.name)}</div>
          <div><div style={{ fontSize:14, fontWeight:600, color:"#111827" }}>{form.name}</div><div style={{ fontSize:11, color:"#9ca3af" }}>EMP-00{emp.id}</div></div>
        </div>
        <div style={{ padding:"16px 22px", display:"flex", flexDirection:"column", gap:13 }}>
          {[["Full Name","name","text"],["Email","email","email"],["Phone","phone","text"]].map(([l,k,t])=>(
            <div key={k}>
              <div style={{ fontSize:12, fontWeight:500, color:"#374151", marginBottom:6 }}>{l}</div>
              <input style={S.inp} type={t} value={form[k]} onChange={e=>setForm({...form,[k]:e.target.value})}/>
            </div>
          ))}
          <div>
            <div style={{ fontSize:12, fontWeight:500, color:"#374151", marginBottom:6 }}>Department</div>
            <select style={S.sel} value={form.dept} onChange={e=>setForm({...form,dept:e.target.value})}>
              {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <div style={{ fontSize:12, fontWeight:500, color:"#374151", marginBottom:6 }}>Role</div>
            <select style={S.sel} value={form.role} onChange={e=>setForm({...form,role:e.target.value})}>
              {ROLES.map(r=><option key={r}>{r}</option>)}
            </select>
          </div>
        </div>
        <div style={{ padding:"0 22px 20px", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button style={S.btnGray} onClick={onClose}>Cancel</button>
          <button style={S.btnBlue} onClick={()=>onSave(emp.id, form)}>Save Changes</button>
        </div>
      </div>
    </div>
  );
}

function DeleteModal({ emp, onConfirm, onCancel }) {
  if (!emp) return null;
  return (
    <div style={S.overlay} onClick={onCancel}>
      <div style={{ ...S.modal, maxWidth:360 }} onClick={e=>e.stopPropagation()}>
        <div style={{ padding:"22px 22px 0" }}>
          <div style={{ width:44, height:44, background:"#fef2f2", borderRadius:11, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:12 }}>
            <svg style={{ width:20, height:20, stroke:"#dc2626", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
              <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/>
            </svg>
          </div>
          <h3 style={{ fontSize:15, fontWeight:600, color:"#111827", marginBottom:6 }}>Remove Employee</h3>
          <p style={{ fontSize:13, color:"#6b7280", lineHeight:1.6, marginBottom:20 }}>
            Are you sure you want to permanently remove <strong style={{ color:"#111827" }}>{emp.name}</strong>? This cannot be undone.
          </p>
        </div>
        <div style={{ padding:"0 22px 22px", display:"flex", gap:8, justifyContent:"flex-end" }}>
          <button style={S.btnGray} onClick={onCancel}>Cancel</button>
          <button style={S.btnRed}  onClick={onConfirm}>Yes, Remove</button>
        </div>
      </div>
    </div>
  );
}

function EmpRow({ e, i, section, employees, onView, onEdit, onDelete, onVerify, onDecline, onReapprove, refreshing }) {
  const col = getColor(employees, e.id);
  const ns  = normalizeStatus(e.status);
  return (
    <tr style={{ borderBottom:"1px solid #f9fafb", opacity:refreshing?0.6:1, transition:"opacity .3s" }}>
      <td style={{ ...S.td, color:"#9ca3af", fontSize:12 }}>{String(i+1).padStart(2,"0")}</td>
      <td style={S.td}>
        <div style={{ display:"flex", alignItems:"center", gap:9 }}>
          <div style={{ ...S.empAv, background:col }}>{ini(e.name)}</div>
          <div>
            <div style={{ fontWeight:500, color:"#111827", fontSize:13 }}>{e.name}</div>
            <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{e.email}</div>
          </div>
        </div>
      </td>
      <td style={{ ...S.td, color:"#6b7280", fontSize:12 }}>{e.phone || "—"}</td>
      <td style={S.td}>
        <span style={{ background:"#f3f4f6", color:"#374151", fontSize:11, fontWeight:500, padding:"3px 8px", borderRadius:6 }}>
          {e.department || e.dept || "—"}
        </span>
      </td>
      {section === "active"  && <td style={{ ...S.td, fontSize:12 }}>{e.role || "Employee"}</td>}
      {section === "pending" && <td style={{ ...S.td, color:"#6b7280", fontSize:12 }}>{e.createdAt ? new Date(e.createdAt).toLocaleDateString("en-IN") : "—"}</td>}
      <td style={S.td}>
        <div style={{ display:"flex", gap:5 }}>
          {section === "active" && <>
            {btn("👁 View",   ()=>onView(e),   "#f3f4f6","#374151","#e5e7eb")}
            {btn("✏ Edit",   ()=>onEdit(e),   "#eff6ff","#2563eb","#bfdbfe")}
            {btn("✕ Remove", ()=>onDelete(e), "#fff5f5","#dc2626","#fecaca")}
          </>}
          {section === "pending" && <>
            {btn("✓ Verify",  ()=>onVerify(e.id),  "#eff6ff","#2563eb","#bfdbfe")}
            {btn("✕ Decline", ()=>onDecline(e.id), "#fee2e2","#dc2626","#fecaca")}
            {btn("👁 View",   ()=>onView(e),        "#f3f4f6","#374151","#e5e7eb")}
          </>}
          {section === "declined" && <>
            {btn("↩ Re-approve", ()=>onReapprove(e.id), "#dcfce7","#16a34a","#bbf7d0")}
            {btn("✕ Remove",     ()=>onDelete(e),        "#fff5f5","#dc2626","#fecaca")}
            {btn("👁 View",      ()=>onView(e),           "#f3f4f6","#374151","#e5e7eb")}
          </>}
        </div>
      </td>
    </tr>
  );
}

function SectionTable({ section, employees, search, dept, refreshing, onView, onEdit, onDelete, onVerify, onDecline, onReapprove }) {
  const list = employees.filter(e => {
    const ns = normalizeStatus(e.status);
    if (section==="active"   && ns!=="Verified")  return false;
    if (section==="pending"  && ns!=="Pending")   return false;
    if (section==="declined" && ns!=="Declined")  return false;
    const ms = !search || e.name.toLowerCase().includes(search.toLowerCase()) || e.email.toLowerCase().includes(search.toLowerCase());
    const md = !dept   || (e.department||e.dept) === dept;
    return ms && md;
  });
  const headers = section==="active" ? ["#","Employee","Phone","Department","Role","Actions"]
    : section==="pending" ? ["#","Employee","Phone","Department","Registered","Actions"]
    : ["#","Employee","Phone","Department","Actions"];
  return (
    <div style={{ ...S.card, overflow:"hidden" }}>
      <table style={{ width:"100%", borderCollapse:"collapse" }}>
        <thead><tr>{headers.map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
        <tbody>
          {list.length === 0 ? (
            <tr><td colSpan={headers.length} style={{ textAlign:"center", color:"#d1d5db", fontSize:13, padding:48 }}>No employees found</td></tr>
          ) : list.map((e,i) => (
            <EmpRow key={e.id} e={e} i={i} section={section} employees={employees} refreshing={refreshing}
              onView={onView} onEdit={onEdit} onDelete={onDelete}
              onVerify={onVerify} onDecline={onDecline} onReapprove={onReapprove}/>
          ))}
        </tbody>
      </table>
      <div style={{ padding:"10px 16px", borderTop:"1px solid #f3f4f6" }}>
        <span style={{ fontSize:12, color:"#9ca3af" }}>Showing {list.length} employee{list.length!==1?"s":""}</span>
      </div>
    </div>
  );
}

export default function Employees() {
  const [employees,  setEmployees ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [countdown,  setCountdown ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,setLastUpdated] = useState(null);
  const [section,    setSection   ] = useState(null);
  const [search,     setSearch    ] = useState("");
  const [deptF,      setDeptF     ] = useState("");
  const [viewEmp,    setViewEmp   ] = useState(null);
  const [editEmp,    setEditEmp   ] = useState(null);
  const [deleteEmp,  setDeleteEmp ] = useState(null);
  const [toast,      setToast     ] = useState({ show:false, message:"", type:"ok" });

  const autoRef      = useRef(null);
  const countdownRef = useRef(null);

  const showToast = (msg, type="ok") => {
    setToast({ show:true, message:msg, type });
    setTimeout(() => setToast(t=>({...t,show:false})), 3000);
  };

  const fetchEmployees = useCallback(async (silent = false) => {
    if (silent) setRefreshing(true);
    else        setLoading(true);
    try {
      const res = await getAllEmployees();
      setEmployees(res.data);
      setLastUpdated(new Date());
    } catch(err) { console.error(err); }
    finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(REFRESH_INTERVAL);
    }
  }, []);

  useEffect(() => { fetchEmployees(false); }, [fetchEmployees]);

  useEffect(() => {
    autoRef.current = setInterval(() => fetchEmployees(true), REFRESH_INTERVAL * 1000);
    return () => clearInterval(autoRef.current);
  }, [fetchEmployees]);

  useEffect(() => {
    countdownRef.current = setInterval(() => setCountdown(c => c <= 1 ? REFRESH_INTERVAL : c - 1), 1000);
    return () => clearInterval(countdownRef.current);
  }, []);

  const handleManualRefresh = () => {
    clearInterval(autoRef.current);
    fetchEmployees(false);
    autoRef.current = setInterval(() => fetchEmployees(true), REFRESH_INTERVAL * 1000);
  };

  const verify = async (id) => {
    const e = employees.find(x => x.id===id);
    try { const res = await verifyEmployee(id); setEmployees(employees.map(x => x.id===id ? res.data : x)); showToast(`${e.name} verified — now Active`); }
    catch(err) { showToast("Failed to verify","err"); }
  };
  const decline = async (id) => {
    const e = employees.find(x => x.id===id);
    try { const res = await declineEmployee(id); setEmployees(employees.map(x => x.id===id ? res.data : x)); showToast(`${e.name} registration declined`,"err"); }
    catch(err) { showToast("Failed to decline","err"); }
  };
  const reapprove = async (id) => {
    const e = employees.find(x => x.id===id);
    try { const res = await verifyEmployee(id); setEmployees(employees.map(x => x.id===id ? res.data : x)); showToast(`${e.name} re-approved — now Active`); }
    catch(err) { showToast("Failed to re-approve","err"); }
  };
  const handleSave = async (id, form) => {
    try {
      const res = await updateEmployee(id, { name:form.name, email:form.email, phone:form.phone, department:form.dept, role:form.role });
      setEmployees(employees.map(e => e.id===id ? res.data : e));
      setEditEmp(null);
      showToast("Employee details updated successfully");
    } catch(err) { showToast("Update failed","err"); }
  };
  const handleDelete = async () => {
    try {
      await deleteEmployee(deleteEmp.id);
      showToast(`${deleteEmp.name} permanently removed`,"err");
      setEmployees(employees.filter(e => e.id !== deleteEmp.id));
      setDeleteEmp(null);
    } catch(err) { showToast("Delete failed","err"); }
  };

  const activeCount   = employees.filter(e=>normalizeStatus(e.status)==="Verified").length;
  const pendingCount  = employees.filter(e=>normalizeStatus(e.status)==="Pending").length;
  const declinedCount = employees.filter(e=>normalizeStatus(e.status)==="Declined").length;
  const progress      = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  const BOXES = [
    { key:"active",   label:"Active Employees",     count:activeCount,   bg:"#eff6ff", color:"#2563eb", sub:"Verified & working",   subColor:"#16a34a" },
    { key:"pending",  label:"Pending Verification", count:pendingCount,  bg:"#fef9c3", color:"#b45309", sub:"Awaiting approval",     subColor:"#b45309" },
    { key:"declined", label:"Declined",             count:declinedCount, bg:"#fee2e2", color:"#dc2626", sub:"Registration rejected", subColor:"#dc2626" },
  ];

  if (loading) return <div style={{ display:"flex", alignItems:"center", justifyContent:"center", height:"60vh", fontSize:14, color:"#9ca3af" }}>Loading employees...</div>;

  return (
    <div style={S.page}>
      <div style={{ marginBottom:16, display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>Employee Management</h1>
          <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Manage company employees and verify new registrations</p>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          {lastUpdated && <span style={{ fontSize:11, color:"#9ca3af" }}>Updated {lastUpdated.toLocaleTimeString([], { hour:"2-digit", minute:"2-digit", second:"2-digit" })}</span>}
          <CountdownRing countdown={countdown} refreshing={refreshing} total={REFRESH_INTERVAL} onClick={handleManualRefresh}/>
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ height:3, background:"#e5e7eb", borderRadius:2, marginBottom:20, overflow:"hidden" }}>
        <div style={{ height:"100%", background:"linear-gradient(90deg,#2563eb,#60a5fa)", borderRadius:2, width:`${progress}%`, transition:"width 1s linear" }}/>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:14, marginBottom:24 }}>
        {BOXES.map(b => (
          <div key={b.key} onClick={() => { setSection(b.key); setSearch(""); setDeptF(""); }}
            style={{ background:"#fff", border:`2px solid ${section===b.key?b.color:"#e5e7eb"}`, borderRadius:14, padding:"18px 20px", cursor:"pointer", transition:"all .15s", boxShadow:section===b.key?`0 0 0 3px ${b.color}22`:"0 1px 3px rgba(0,0,0,.04)", transform:section===b.key?"translateY(-2px)":"none", opacity:refreshing?0.7:1 }}
            onMouseEnter={e=>{ if(section!==b.key) e.currentTarget.style.transform="translateY(-2px)"; }}
            onMouseLeave={e=>{ if(section!==b.key) e.currentTarget.style.transform="none"; }}>
            <div style={{ width:40, height:40, borderRadius:10, background:b.bg, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:8 }}>
              <span style={{ fontSize:18, fontWeight:700, color:b.color }}>{b.count}</span>
            </div>
            <div style={{ fontSize:26, fontWeight:700, color:"#111827", lineHeight:1, marginBottom:4 }}>{b.count}</div>
            <div style={{ fontSize:13, color:"#374151", fontWeight:500, marginBottom:3 }}>{b.label}</div>
            <div style={{ fontSize:11, color:b.subColor }}>{b.sub}</div>
            {section === b.key && <div style={{ marginTop:8, fontSize:11, color:b.color, fontWeight:500 }}>▼ Viewing now</div>}
          </div>
        ))}
      </div>

      {section && (
        <>
          <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:12 }}>
            <h2 style={{ fontSize:15, fontWeight:600, color:"#111827" }}>{{ active:"Active Employees", pending:"Pending Verification", declined:"Declined Registrations" }[section]}</h2>
            <span onClick={() => setSection(null)} style={{ fontSize:12, color:"#2563eb", cursor:"pointer", fontWeight:500 }}>← Back to overview</span>
          </div>
          <div style={{ display:"flex", gap:10, marginBottom:14 }}>
            <input style={{ flex:2, padding:"8px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none" }}
              placeholder="Search by name or email..." value={search} onChange={e=>setSearch(e.target.value)}/>
            <select style={{ flex:1, padding:"8px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer" }}
              value={deptF} onChange={e=>setDeptF(e.target.value)}>
              <option value="">All Departments</option>
              {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
            </select>
          </div>
          <SectionTable section={section} employees={employees} search={search} dept={deptF} refreshing={refreshing}
            onView={setViewEmp} onEdit={setEditEmp} onDelete={setDeleteEmp}
            onVerify={verify} onDecline={decline} onReapprove={reapprove}/>
        </>
      )}

      {viewEmp   && <ViewModal   emp={viewEmp}   employees={employees} onEdit={setEditEmp} onClose={()=>setViewEmp(null)}/>}
      {editEmp   && <EditModal   emp={editEmp}   employees={employees} onSave={handleSave} onClose={()=>setEditEmp(null)}/>}
      {deleteEmp && <DeleteModal emp={deleteEmp} onConfirm={handleDelete} onCancel={()=>setDeleteEmp(null)}/>}
      <Toast show={toast.show} message={toast.message} type={toast.type}/>
    </div>
  );
}