import useLiveData from "../../useLiveData";
import { useState } from "react";
import { API_BASE_URL } from "../../api/config";

const COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2","#65a30d","#c026d3"];
const ini = (n) => (n || "?").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

const API = `${API_BASE_URL}/departments`;

const S = {
  page:      { background:"#f5f6fa", minHeight:"100vh", padding:"24px", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  card:      { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"18px 20px", marginBottom:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  cardLabel: { fontSize:11, fontWeight:600, color:"#6b7280", marginBottom:10, display:"flex", alignItems:"center", gap:6 },
  formRow:   { display:"flex", gap:10 },
  input:     { flex:1, padding:"9px 13px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:13, color:"#111827", outline:"none" },
  btnAdd:    { padding:"9px 18px", background:"#2563eb", color:"#fff", border:"none", borderRadius:10, fontSize:13, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" },
  statsRow:  { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:14 },
  mstat:     { background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"13px 15px", display:"flex", alignItems:"center", gap:10, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  tcard:     { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  ttop:      { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", borderBottom:"1px solid #f3f4f6" },
  ttopTitle: { fontSize:13, fontWeight:600, color:"#111827" },
  searchWrap:{ position:"relative", display:"flex", alignItems:"center" },
  searchInp: { padding:"7px 10px 7px 28px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:12, outline:"none", color:"#374151", width:170 },
  th:        { fontSize:11, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"10px 18px", borderBottom:"1px solid #f3f4f6", letterSpacing:".3px", background:"#f9fafb" },
  td:        { fontSize:13, color:"#374151", padding:"12px 18px", borderBottom:"1px solid #f9fafb" },
  dav:       { width:30, height:30, borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"#fff", flexShrink:0 },
  ec:        { background:"#eff6ff", color:"#2563eb", fontSize:11, fontWeight:600, padding:"2px 9px", borderRadius:20, display:"inline-block" },
  be:        { padding:"5px 11px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:4 },
  bd:        { padding:"5px 11px", background:"#fff5f5", color:"#dc2626", border:"1px solid #fecaca", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:4 },
  overlay:   { position:"fixed", inset:0, background:"rgba(0,0,0,.3)", zIndex:50, display:"flex", alignItems:"center", justifyContent:"center" },
  modal:     { background:"#fff", borderRadius:16, padding:26, width:340, boxShadow:"0 20px 60px rgba(0,0,0,.15)" },
  modalIcon: { width:46, height:46, borderRadius:12, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:14 },
  modalH:    { fontSize:15, fontWeight:600, color:"#111827", marginBottom:5 },
  modalP:    { fontSize:13, color:"#6b7280", lineHeight:1.6, marginBottom:20 },
  modalBtns: { display:"flex", gap:8, justifyContent:"flex-end" },
  bcn:       { padding:"8px 16px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  bcd:       { padding:"8px 16px", background:"#dc2626", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  bce:       { padding:"8px 16px", background:"#2563eb", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  einp:      { width:"100%", padding:"9px 12px", border:"1.5px solid #e5e7eb", borderRadius:9, fontSize:13, color:"#111827", outline:"none", marginBottom:16, display:"block", boxSizing:"border-box" },
};

function Toast({ show, message, type }) {
  return (
    <div style={{ position:"fixed", bottom:20, right:20, background:"#111827", color:"#fff", fontSize:12, fontWeight:500, padding:"10px 16px", borderRadius:10, zIndex:100, display:"flex", alignItems:"center", gap:8, opacity:show?1:0, transform:show?"translateY(0)":"translateY(6px)", transition:"all .3s", pointerEvents:"none" }}>
      <svg style={{ width:14, height:14, strokeWidth:2.5, fill:"none", strokeLinecap:"round", strokeLinejoin:"round", stroke:type==="ok"?"#4ade80":"#f87171" }} viewBox="0 0 24 24">
        {type==="ok" ? <polyline points="20 6 9 17 4 12"/> : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
      </svg>
      {message}
    </div>
  );
}

function DeleteModal({ dept, onConfirm, onCancel, loading }) {
  if (!dept) return null;
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={{ ...S.modalIcon, background:"#fef2f2" }}>
          <svg style={{ width:22, height:22, stroke:"#dc2626", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </div>
        <h3 style={S.modalH}>Delete Department</h3>
        <p style={S.modalP}>
          Are you sure you want to delete <strong style={{ color:"#111827" }}>"{dept.name}"</strong>? This cannot be undone.
          {dept.employeeCount > 0 && (
            <span style={{ display:"block", marginTop:8, color:"#b45309", background:"#fef9c3", padding:"6px 10px", borderRadius:7, fontSize:12 }}>
              ⚠️ This department has {dept.employeeCount} employee{dept.employeeCount > 1 ? "s" : ""}. They will not be deleted but their department field will be unaffected.
            </span>
          )}
        </p>
        <div style={S.modalBtns}>
          <button style={S.bcn} onClick={onCancel}>Cancel</button>
          <button style={{ ...S.bcd, opacity: loading ? 0.7 : 1 }} onClick={onConfirm} disabled={loading}>
            {loading ? "Deleting..." : "Yes, Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}

function EditModal({ dept, onConfirm, onCancel, loading }) {
  const [val, setVal] = useState(dept?.name || "");
  if (!dept) return null;
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={{ ...S.modalIcon, background:"#eff6ff" }}>
          <svg style={{ width:22, height:22, stroke:"#2563eb", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
            <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
            <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
          </svg>
        </div>
        <h3 style={S.modalH}>Edit Department</h3>
        <p style={{ fontSize:13, color:"#6b7280", marginBottom:12 }}>Update the department name below.</p>
        <input autoFocus style={S.einp} value={val} onChange={e => setVal(e.target.value)}
          onKeyDown={e => e.key === "Enter" && onConfirm(val)} placeholder="Department name" />
        <div style={S.modalBtns}>
          <button style={S.bcn} onClick={onCancel}>Cancel</button>
          <button style={{ ...S.bce, opacity: loading ? 0.7 : 1 }} onClick={() => onConfirm(val)} disabled={loading}>
            {loading ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Departments() {
  const [depts,   setDepts  ] = useState([]);
  const [loading, setLoading] = useState(true);
  const [input,   setInput  ] = useState("");
  const [search,  setSearch ] = useState("");
  const [delDept, setDelDept] = useState(null);
  const [editDept,setEditDept]= useState(null);
  const [saving,  setSaving ] = useState(false);
  const [toast,   setToast  ] = useState({ show:false, message:"", type:"ok" });

  const showToast = (message, type="ok") => {
    setToast({ show:true, message, type });
    setTimeout(() => setToast(t => ({ ...t, show:false })), 3000);
  };

  const fetchDepts = async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const res = await fetch(API);
      if (!res.ok) throw new Error("Request failed");
      const data = await res.json();
      setDepts(data);
    } catch {
      if (!silent) showToast("Failed to load departments", "err");
    } finally {
      setLoading(false);
    }
  };

  useLiveData(fetchDepts);

  const handleAdd = async () => {
    const v = input.trim();
    if (!v) { showToast("Please enter a department name", "err"); return; }
    setSaving(true);
    try {
      const res = await fetch(API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to add");
      setInput("");
      showToast(`"${v}" added successfully`);
      fetchDepts();
    } catch (e) {
      showToast(e.message, "err");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API}/${delDept.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Failed to delete");
      showToast(`"${delDept.name}" deleted`, "err");
      setDelDept(null);
      fetchDepts();
    } catch (e) {
      showToast(e.message, "err");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = async (newName) => {
    const v = newName.trim();
    if (!v) { showToast("Name cannot be empty", "err"); return; }
    setSaving(true);
    try {
      const res = await fetch(`${API}/${editDept.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: v }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to update");
      showToast(`Renamed to "${v}"`);
      setEditDept(null);
      fetchDepts();
    } catch (e) {
      showToast(e.message, "err");
    } finally {
      setSaving(false);
    }
  };

  const filtered   = depts.filter(d => d.name.toLowerCase().includes(search.toLowerCase()));
  const totalEmps  = depts.reduce((s, d) => s + (d.employeeCount || 0), 0);
  const emptyDepts = depts.filter(d => (d.employeeCount || 0) === 0).length;

  const formatDate = (dt) => {
    if (!dt) return "—";
    try { return new Date(dt).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" }); }
    catch { return "—"; }
  };

  return (
    <div style={S.page}>
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>Department Management</h1>
        <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Add, edit or remove departments in your organisation</p>
      </div>

      {/* Add Form */}
      <div style={S.card}>
        <div style={S.cardLabel}>
          <svg style={{ width:13, height:13, stroke:"#2563eb", strokeWidth:2.5, fill:"none", strokeLinecap:"round" }} viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          ADD NEW DEPARTMENT
        </div>
        <div style={S.formRow}>
          <input style={S.input} value={input} onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleAdd()}
            placeholder="Enter department name (e.g. Human Resources)" maxLength={60} />
          <button style={{ ...S.btnAdd, opacity: saving ? 0.7 : 1 }} onClick={handleAdd} disabled={saving}>
            <svg style={{ width:13, height:13, stroke:"#fff", strokeWidth:2.5, fill:"none", strokeLinecap:"round" }} viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            {saving ? "Adding..." : "Add Department"}
          </button>
        </div>
      </div>

      {/* Stats — real numbers */}
      <div style={S.statsRow}>
        {[
          { label:"Total Departments", value: loading ? "…" : depts.length, bg:"#eff6ff", color:"#2563eb" },
          { label:"Total Employees",   value: loading ? "…" : totalEmps,    bg:"#f0fdf4", color:"#16a34a" },
          { label:"Empty Departments", value: loading ? "…" : emptyDepts,   bg:"#fefce8", color:"#ca8a04" },
        ].map(s => (
          <div key={s.label} style={S.mstat}>
            <div style={{ width:36, height:36, background:s.bg, borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <span style={{ fontSize:17, fontWeight:700, color:s.color }}>{s.value}</span>
            </div>
            <span style={{ fontSize:11, color:"#9ca3af" }}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={S.tcard}>
        <div style={S.ttop}>
          <span style={S.ttopTitle}>All Departments</span>
          <div style={S.searchWrap}>
            <svg style={{ position:"absolute", left:9, width:13, height:13, stroke:"#9ca3af", strokeWidth:2, fill:"none", strokeLinecap:"round" }} viewBox="0 0 24 24">
              <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
            <input style={S.searchInp} placeholder="Search departments..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>
        <table style={{ width:"100%", borderCollapse:"collapse" }}>
          <thead>
            <tr>{["#","Department Name","Employees","Added On","Actions"].map(h => (
              <th key={h} style={S.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} style={{ textAlign:"center", color:"#9ca3af", fontSize:13, padding:40 }}>Loading departments...</td></tr>
            ) : filtered.length === 0 ? (
              <tr><td colSpan={5} style={{ textAlign:"center", color:"#d1d5db", fontSize:13, padding:40 }}>No departments found</td></tr>
            ) : filtered.map((d, i) => (
              <tr key={d.id} onMouseEnter={e => e.currentTarget.style.background="#fafbff"} onMouseLeave={e => e.currentTarget.style.background="transparent"}>
                <td style={{ ...S.td, color:"#9ca3af", fontSize:12 }}>{String(i+1).padStart(2,"0")}</td>
                <td style={S.td}>
                  <div style={{ display:"flex", alignItems:"center", gap:9 }}>
                    <div style={{ ...S.dav, background:COLORS[i % COLORS.length] }}>{ini(d.name)}</div>
                    <span style={{ fontWeight:500, color:"#111827" }}>{d.name}</span>
                  </div>
                </td>
                <td style={S.td}>
                  <span style={S.ec}>{d.employeeCount || 0} employee{(d.employeeCount || 0) !== 1 ? "s" : ""}</span>
                </td>
                <td style={{ ...S.td, color:"#9ca3af", fontSize:12 }}>{formatDate(d.createdAt)}</td>
                <td style={S.td}>
                  <div style={{ display:"flex", gap:5 }}>
                    <button style={S.be} onClick={() => setEditDept(d)}>
                      <svg style={{ width:11, height:11, stroke:"#2563eb", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                      </svg>
                      Edit
                    </button>
                    <button style={S.bd} onClick={() => setDelDept(d)}>
                      <svg style={{ width:11, height:11, stroke:"#dc2626", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
                        <polyline points="3 6 5 6 21 6"/>
                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
                      </svg>
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <DeleteModal dept={delDept}  onConfirm={handleDelete} onCancel={() => setDelDept(null)}  loading={saving} />
      <EditModal   dept={editDept} onConfirm={handleEdit}   onCancel={() => setEditDept(null)} loading={saving} />
      <Toast show={toast.show} message={toast.message} type={toast.type} />
    </div>
  );
}