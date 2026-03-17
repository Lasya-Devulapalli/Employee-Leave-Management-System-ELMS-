import { useState } from "react";

const COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2","#65a30d","#c026d3"];

const INIT_TYPES = [
  { id:1, name:"Casual Leave",      abbr:"CL",  days:10, cf:"No"  },
  { id:2, name:"Sick Leave",        abbr:"SL",  days:10, cf:"Yes" },
  { id:3, name:"Study Leave",       abbr:"STL", days:30, cf:"No"  },
  { id:4, name:"Leave Without Pay", abbr:"LWP", days:20, cf:"No"  },
  { id:5, name:"Earned Leave",      abbr:"EL",  days:15, cf:"Yes" },
];

const getAbbr = (name) => {
  const words = name.trim().split(" ");
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.map((w) => w[0]).join("").toUpperCase().slice(0, 3);
};

/* ── Shared Styles ── */
const S = {
  page:      { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  card:      { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"18px 20px", marginBottom:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  fcLabel:   { fontSize:11, fontWeight:600, color:"#6b7280", marginBottom:12, display:"flex", alignItems:"center", gap:6 },
  formRow:   { display:"grid", gridTemplateColumns:"2fr 1.2fr 1.2fr auto", gap:10, alignItems:"center" },
  inp:       { padding:"9px 13px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:13, color:"#111827", outline:"none", width:"100%" },
  sel:       { padding:"9px 13px", border:"1.5px solid #e5e7eb", borderRadius:10, fontSize:13, color:"#111827", outline:"none", background:"#fff", width:"100%", cursor:"pointer" },
  btnAdd:    { padding:"9px 18px", background:"#2563eb", color:"#fff", border:"none", borderRadius:10, fontSize:13, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:6, whiteSpace:"nowrap" },
  statsRow:  { display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:12, marginBottom:14 },
  mstat:     { background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"13px 15px", display:"flex", alignItems:"center", gap:10, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  tcard:     { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  ttop:      { display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 18px", borderBottom:"1px solid #f3f4f6" },
  th:        { fontSize:11, fontWeight:600, color:"#9ca3af", textAlign:"left", padding:"10px 18px", borderBottom:"1px solid #f3f4f6", letterSpacing:".3px", background:"#f9fafb" },
  td:        { fontSize:13, color:"#374151", padding:"12px 18px", borderBottom:"1px solid #f9fafb" },
  tdEdit:    { padding:"10px 18px", background:"#f0f6ff", borderLeft:"3px solid #2563eb", borderBottom:"1px solid #dbeafe" },
  editRow:   { display:"grid", gridTemplateColumns:"2fr 1.2fr 1.2fr auto", gap:8, alignItems:"center" },
  eInp:      { padding:"7px 11px", border:"1.5px solid #2563eb", borderRadius:8, fontSize:13, color:"#111827", outline:"none", width:"100%" },
  eSel:      { padding:"7px 11px", border:"1.5px solid #2563eb", borderRadius:8, fontSize:13, color:"#111827", background:"#fff", outline:"none", width:"100%", cursor:"pointer" },
  be:        { padding:"5px 11px", background:"#eff6ff", color:"#2563eb", border:"1px solid #bfdbfe", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:4 },
  bd:        { padding:"5px 11px", background:"#fff5f5", color:"#dc2626", border:"1px solid #fecaca", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer", display:"flex", alignItems:"center", gap:4 },
  bs:        { padding:"6px 12px", background:"#2563eb", color:"#fff", border:"none", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer" },
  bx:        { padding:"6px 12px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:7, fontSize:11, fontWeight:500, cursor:"pointer" },
  overlay:   { position:"fixed", inset:0, background:"rgba(0,0,0,.3)", zIndex:50, display:"flex", alignItems:"center", justifyContent:"center" },
  modal:     { background:"#fff", borderRadius:16, padding:26, width:340, boxShadow:"0 20px 60px rgba(0,0,0,.15)" },
  bcn:       { padding:"8px 16px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
  bcd:       { padding:"8px 16px", background:"#dc2626", color:"#fff", border:"none", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer" },
};

/* ── SVG Icons ── */
const IconPlus   = () => <svg style={{width:13,height:13,stroke:"#fff",strokeWidth:2.5,fill:"none",strokeLinecap:"round"}} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>;
const IconEdit   = () => <svg style={{width:11,height:11,stroke:"#2563eb",strokeWidth:2,fill:"none",strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const IconTrash  = () => <svg style={{width:11,height:11,stroke:"#dc2626",strokeWidth:2,fill:"none",strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/></svg>;
const IconCal    = () => <svg style={{width:12,height:12,stroke:"#6b7280",strokeWidth:2,fill:"none",strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>;

/* ── Toast ── */
function Toast({ show, message, type }) {
  return (
    <div style={{
      position:"fixed", bottom:20, right:20, background:"#111827", color:"#fff",
      fontSize:12, fontWeight:500, padding:"10px 16px", borderRadius:10, zIndex:100,
      display:"flex", alignItems:"center", gap:8,
      opacity: show ? 1 : 0,
      transform: show ? "translateY(0)" : "translateY(6px)",
      transition:"all .3s", pointerEvents:"none"
    }}>
      <svg style={{width:14,height:14,strokeWidth:2.5,fill:"none",strokeLinecap:"round",stroke: type==="ok"?"#4ade80":"#f87171"}} viewBox="0 0 24 24">
        {type==="ok" ? <polyline points="20 6 9 17 4 12"/> : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
      </svg>
      {message}
    </div>
  );
}

/* ── Delete Modal ── */
function DeleteModal({ type, onConfirm, onCancel }) {
  if (!type) return null;
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <div style={{width:46,height:46,background:"#fef2f2",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"center",marginBottom:14}}>
          <svg style={{width:22,height:22,stroke:"#dc2626",strokeWidth:2,fill:"none",strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24">
            <polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/>
            <path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>
          </svg>
        </div>
        <h3 style={{fontSize:15,fontWeight:600,color:"#111827",marginBottom:5}}>Delete Leave Type</h3>
        <p style={{fontSize:13,color:"#6b7280",lineHeight:1.6,marginBottom:20}}>
          Are you sure you want to delete <strong style={{color:"#111827"}}>"{type.name}"</strong>? This cannot be undone.
        </p>
        <div style={{display:"flex",gap:8,justifyContent:"flex-end"}}>
          <button style={S.bcn} onClick={onCancel}>Cancel</button>
          <button style={S.bcd} onClick={onConfirm}>Yes, Delete</button>
        </div>
      </div>
    </div>
  );
}

/* ── Inline Edit Row ── */
function EditRow({ type, onSave, onCancel }) {
  const [name, setName] = useState(type.name);
  const [days, setDays] = useState(type.days);
  const [cf,   setCf  ] = useState(type.cf);
  return (
    <tr>
      <td colSpan={5} style={S.tdEdit}>
        <div style={{fontSize:11,fontWeight:600,color:"#2563eb",marginBottom:8}}>EDITING: {type.name}</div>
        <div style={S.editRow}>
          <input style={S.eInp} value={name} onChange={e=>setName(e.target.value)} placeholder="Leave type name"
            onKeyDown={e=>e.key==="Enter"&&onSave({name,days,cf})}/>
          <input style={S.eInp} type="number" min="1" max="365" value={days}
            onChange={e=>setDays(parseInt(e.target.value)||"")} placeholder="Days"/>
          <select style={S.eSel} value={cf} onChange={e=>setCf(e.target.value)}>
            <option value="No">Carry Forward: No</option>
            <option value="Yes">Carry Forward: Yes</option>
          </select>
          <div style={{display:"flex",gap:5}}>
            <button style={S.bs} onClick={()=>onSave({name,days,cf})}>Save</button>
            <button style={S.bx} onClick={onCancel}>Cancel</button>
          </div>
        </div>
      </td>
    </tr>
  );
}

/* ── Main ── */
export default function LeaveTypes() {
  const [types,    setTypes  ] = useState(INIT_TYPES);
  const [name,     setName   ] = useState("");
  const [days,     setDays   ] = useState("");
  const [cf,       setCf     ] = useState("No");
  const [editId,   setEditId ] = useState(null);
  const [delId,    setDelId  ] = useState(null);
  const [nextId,   setNextId ] = useState(6);
  const [toast,    setToast  ] = useState({ show:false, message:"", type:"ok" });

  const showToast = (message, type="ok") => {
    setToast({ show:true, message, type });
    setTimeout(() => setToast(t=>({...t,show:false})), 3000);
  };

  const handleAdd = () => {
    const n = name.trim();
    const d = parseInt(days);
    if (!n)        { showToast("Please enter a leave type name","err"); return; }
    if (!d || d<1) { showToast("Please enter a valid number of days","err"); return; }
    if (types.find(t=>t.name.toLowerCase()===n.toLowerCase())) { showToast("Leave type already exists","err"); return; }
    setTypes([...types, { id:nextId, name:n, abbr:getAbbr(n), days:d, cf }]);
    setNextId(nextId+1); setName(""); setDays(""); setCf("No");
    showToast(`"${n}" added successfully`);
  };

  const handleSave = (id, updates) => {
    const n = updates.name.trim();
    const d = parseInt(updates.days);
    if (!n)        { showToast("Name cannot be empty","err"); return; }
    if (!d || d<1) { showToast("Days must be at least 1","err"); return; }
    setTypes(types.map(t => t.id===id ? {...t, name:n, abbr:getAbbr(n), days:d, cf:updates.cf} : t));
    setEditId(null);
    showToast(`"${n}" updated successfully`);
  };

  const handleDelete = () => {
    const t = types.find(x=>x.id===delId);
    setTypes(types.filter(x=>x.id!==delId));
    setDelId(null);
    showToast(`"${t.name}" deleted`, "err");
  };

  const cfCount  = types.filter(t=>t.cf==="Yes").length;
  const avgDays  = types.length ? Math.round(types.reduce((s,t)=>s+t.days,0)/types.length) : 0;

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:18,fontWeight:600,color:"#111827"}}>Leave Types</h1>
        <p style={{fontSize:12,color:"#9ca3af",marginTop:3}}>Define leave types, annual allocation and carry forward policy</p>
      </div>

      {/* Add Form */}
      <div style={S.card}>
        <div style={S.fcLabel}>
          <svg style={{width:13,height:13,stroke:"#2563eb",strokeWidth:2.5,fill:"none",strokeLinecap:"round"}} viewBox="0 0 24 24">
            <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
          </svg>
          ADD NEW LEAVE TYPE
        </div>
        <div style={S.formRow}>
          <input style={S.inp} value={name} onChange={e=>setName(e.target.value)}
            onKeyDown={e=>e.key==="Enter"&&handleAdd()} placeholder="Leave type name (e.g. Sick Leave)"/>
          <input style={S.inp} type="number" min="1" max="365" value={days}
            onChange={e=>setDays(e.target.value)} placeholder="Days (e.g. 12)"/>
          <select style={S.sel} value={cf} onChange={e=>setCf(e.target.value)}>
            <option value="No">Carry Forward: No</option>
            <option value="Yes">Carry Forward: Yes</option>
          </select>
          <button style={S.btnAdd} onClick={handleAdd}>
            <IconPlus/> Add
          </button>
        </div>
      </div>

      {/* Stats */}
      <div style={S.statsRow}>
        {[
          { label:"Total Leave Types",       value:types.length, bg:"#eff6ff", color:"#2563eb" },
          { label:"Carry Forward Enabled",   value:cfCount,      bg:"#dcfce7", color:"#16a34a" },
          { label:"Avg. Days Allocated",     value:avgDays,      bg:"#fef9c3", color:"#ca8a04" },
        ].map(s=>(
          <div key={s.label} style={S.mstat}>
            <div style={{width:36,height:36,background:s.bg,borderRadius:9,display:"flex",alignItems:"center",justifyContent:"center"}}>
              <span style={{fontSize:17,fontWeight:700,color:s.color}}>{s.value}</span>
            </div>
            <span style={{fontSize:11,color:"#9ca3af"}}>{s.label}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div style={S.tcard}>
        <div style={S.ttop}>
          <span style={{fontSize:13,fontWeight:600,color:"#111827"}}>All Leave Types</span>
          <span style={{fontSize:12,color:"#9ca3af"}}>Click Edit on a row to update inline</span>
        </div>
        <table style={{width:"100%",borderCollapse:"collapse"}}>
          <thead>
            <tr>{["#","Leave Type","Annual Allocation","Carry Forward","Actions"].map(h=>(
              <th key={h} style={S.th}>{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {types.length===0 ? (
              <tr><td colSpan={5} style={{textAlign:"center",color:"#d1d5db",fontSize:13,padding:40}}>No leave types found</td></tr>
            ) : types.map((t,i) => {
              const col = COLORS[i%COLORS.length];
              if (t.id===editId) {
                return <EditRow key={t.id} type={t} onSave={(u)=>handleSave(t.id,u)} onCancel={()=>setEditId(null)}/>;
              }
              return (
                <tr key={t.id} style={{borderBottom:"1px solid #f9fafb"}}>
                  <td style={{...S.td,color:"#9ca3af",fontSize:12}}>{String(i+1).padStart(2,"0")}</td>
                  <td style={S.td}>
                    <div style={{display:"flex",alignItems:"center",gap:7}}>
                      <div style={{width:9,height:9,borderRadius:"50%",background:col,flexShrink:0}}/>
                      <span style={{fontWeight:500,color:"#111827"}}>{t.name}</span>
                      <span style={{fontSize:10,fontWeight:600,padding:"1px 6px",borderRadius:6,background:col+"18",color:col}}>{t.abbr}</span>
                    </div>
                  </td>
                  <td style={S.td}>
                    <div style={{background:"#f3f4f6",borderRadius:8,padding:"5px 10px",display:"inline-flex",alignItems:"center",gap:5}}>
                      <IconCal/>
                      <span style={{fontSize:13,fontWeight:600,color:"#111827"}}>{t.days}</span>
                      <span style={{fontSize:11,color:"#9ca3af"}}>days / year</span>
                    </div>
                  </td>
                  <td style={S.td}>
                    <span style={{
                      background: t.cf==="Yes"?"#dcfce7":"#f3f4f6",
                      color:      t.cf==="Yes"?"#16a34a":"#6b7280",
                      fontSize:11, fontWeight:600, padding:"2px 9px", borderRadius:20, display:"inline-block"
                    }}>{t.cf==="Yes"?"✓ Yes":"✗ No"}</span>
                  </td>
                  <td style={S.td}>
                    <div style={{display:"flex",gap:5}}>
                      <button style={S.be} onClick={()=>setEditId(t.id)}><IconEdit/>Edit</button>
                      <button style={S.bd} onClick={()=>setDelId(t.id)}><IconTrash/>Delete</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <DeleteModal type={types.find(t=>t.id===delId)||null} onConfirm={handleDelete} onCancel={()=>setDelId(null)}/>
      <Toast show={toast.show} message={toast.message} type={toast.type}/>
    </div>
  );
}
