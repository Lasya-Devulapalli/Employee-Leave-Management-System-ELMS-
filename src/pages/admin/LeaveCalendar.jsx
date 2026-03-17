import { useState } from "react";

const LEAVE_COLORS = {
  "Sick Leave":   { bg:"#bfdbfe", text:"#1e40af" },
  "Casual Leave": { bg:"#bbf7d0", text:"#166534" },
  "Study Leave":  { bg:"#fde68a", text:"#854d0e" },
  "Vacation":     { bg:"#e9d5ff", text:"#6b21a8" },
};
const AV_COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2"];
const DAYS      = ["SUN","MON","TUE","WED","THU","FRI","SAT"];
const MONTHS    = ["January","February","March","April","May","June","July","August","September","October","November","December"];

const INIT_LEAVES = [
  { id:1,  emp:"JP",    dept:"Computer Science", type:"Casual Leave", from:"2026-03-03", to:"2026-03-05" },
  { id:2,  emp:"Alice", dept:"AI & DS",           type:"Sick Leave",   from:"2026-03-03", to:"2026-03-04" },
  { id:3,  emp:"Bob",   dept:"AI & DS",           type:"Study Leave",  from:"2026-03-03", to:"2026-03-07" },
  { id:4,  emp:"Ajith", dept:"AI & DS",           type:"Casual Leave", from:"2026-03-10", to:"2026-03-11" },
  { id:5,  emp:"Priya", dept:"Finance",            type:"Vacation",     from:"2026-03-12", to:"2026-03-18" },
  { id:6,  emp:"Rahul", dept:"Computer Science",   type:"Sick Leave",   from:"2026-03-14", to:"2026-03-15" },
  { id:7,  emp:"Sneha", dept:"HR",                 type:"Casual Leave", from:"2026-03-17", to:"2026-03-17" },
  { id:8,  emp:"Vijay", dept:"Engineering",        type:"Study Leave",  from:"2026-03-20", to:"2026-03-22" },
  { id:9,  emp:"Meera", dept:"Finance",            type:"Sick Leave",   from:"2026-03-20", to:"2026-03-21" },
  { id:10, emp:"JP",    dept:"Computer Science",   type:"Vacation",     from:"2026-03-25", to:"2026-03-28" },
];

const DEPARTMENTS = ["Computer Science","AI & DS","Finance","HR","Engineering"];
const LEAVE_TYPES = ["Sick Leave","Casual Leave","Study Leave","Vacation"];

const ini = (n) => n.split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

const dateRange = (from, to) => {
  const dates = [];
  let d = new Date(from);
  const end = new Date(to);
  while (d <= end) { dates.push(d.toISOString().slice(0, 10)); d.setDate(d.getDate() + 1); }
  return dates;
};

const pad = (n) => String(n).padStart(2, "0");

/* ── Styles ── */
const S = {
  page:      { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  topBar:    { display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:16, flexWrap:"wrap", gap:10 },
  navBtn:    { padding:"7px 14px", background:"#fff", border:"1px solid #e5e7eb", borderRadius:8, fontSize:13, color:"#374151", cursor:"pointer" },
  monthTitle:{ fontSize:16, fontWeight:600, color:"#111827", minWidth:160, textAlign:"center" },
  fsel:      { padding:"7px 11px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:12, color:"#111827", outline:"none", background:"#fff", cursor:"pointer" },
  todayBtn:  { padding:"7px 14px", background:"#2563eb", color:"#fff", border:"none", borderRadius:8, fontSize:13, fontWeight:500, cursor:"pointer" },
  calCard:   { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, overflow:"hidden", boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  dayHdr:    { padding:"10px 0", textAlign:"center", fontSize:11, fontWeight:600, color:"#9ca3af", letterSpacing:".4px" },
  detPanel:  { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"18px 20px", marginTop:14, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  overlay:   { position:"fixed", inset:0, background:"rgba(0,0,0,.3)", zIndex:50, display:"flex", alignItems:"center", justifyContent:"center" },
  modal:     { background:"#fff", borderRadius:14, padding:22, width:360, boxShadow:"0 20px 60px rgba(0,0,0,.15)" },
};

/* ── Leave Chip ── */
function LeaveChip({ leave }) {
  const c = LEAVE_COLORS[leave.type] || { bg:"#f3f4f6", text:"#374151" };
  return (
    <div style={{ fontSize:10, fontWeight:500, padding:"2px 6px", borderRadius:4, marginBottom:2, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis", background:c.bg, color:c.text, cursor:"pointer" }}
      title={`${leave.emp} — ${leave.type}`}>
      {leave.emp}
    </div>
  );
}

/* ── Calendar Cell ── */
function CalCell({ day, dateStr, isCurrentMonth, isToday, leaves, onSelect, onMore }) {
  const hasConflict = leaves.length >= 2;
  const shown = leaves.slice(0, 2);
  const extra = leaves.length - 2;

  return (
    <div onClick={() => isCurrentMonth && onSelect(dateStr)}
      style={{
        minHeight:90, borderRight:"1px solid #f0f1f3", borderBottom:"1px solid #f0f1f3",
        padding:6, position:"relative", cursor: isCurrentMonth ? "pointer" : "default",
        background: isToday ? "#eff6ff" : !isCurrentMonth ? "#fafafa" : "#fff",
        transition:"background .12s",
      }}
      onMouseEnter={e => { if(isCurrentMonth && !isToday) e.currentTarget.style.background="#fafbff"; }}
      onMouseLeave={e => { if(isCurrentMonth && !isToday) e.currentTarget.style.background="#fff"; }}
    >
      <div style={{
        fontSize:12, fontWeight:500, color: !isCurrentMonth ? "#d1d5db" : "#374151",
        width:24, height:24, display:"flex", alignItems:"center", justifyContent:"center", marginBottom:4,
        ...(isToday ? { background:"#2563eb", color:"#fff", borderRadius:"50%" } : {})
      }}>{day}</div>

      {shown.map((l, i) => <LeaveChip key={i} leave={l}/>)}
      {extra > 0 && (
        <div onClick={e => { e.stopPropagation(); onMore(dateStr); }}
          style={{ fontSize:10, color:"#6b7280", padding:"1px 4px", cursor:"pointer" }}>
          +{extra} more
        </div>
      )}
      {hasConflict && (
        <div style={{ position:"absolute", top:4, right:4, width:7, height:7, background:"#ef4444", borderRadius:"50%" }} title="Conflict"/>
      )}
    </div>
  );
}

/* ── Detail Panel ── */
function DetailPanel({ dateStr, leaves }) {
  if (!dateStr) return (
    <div style={S.detPanel}>
      <div style={{ fontSize:13, color:"#9ca3af", textAlign:"center", padding:"20px 0" }}>Select a date to view leave details</div>
    </div>
  );

  const d = new Date(dateStr);
  const label = d.toLocaleDateString("en-US", { weekday:"long", month:"long", day:"numeric", year:"numeric" });

  return (
    <div style={S.detPanel}>
      <div style={{ fontSize:13, fontWeight:600, color:"#111827", marginBottom:12 }}>
        {label} — {leaves.length} employee{leaves.length !== 1 ? "s" : ""} on leave
      </div>
      {leaves.length === 0
        ? <div style={{ fontSize:13, color:"#9ca3af", textAlign:"center", padding:"16px 0" }}>No leaves on this date</div>
        : leaves.map((l, i) => {
            const c = LEAVE_COLORS[l.type] || { bg:"#f3f4f6", text:"#374151" };
            return (
              <div key={l.id} style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 0", borderBottom:"1px solid #f9fafb" }}>
                <div style={{ width:30, height:30, borderRadius:"50%", background:AV_COLORS[i%AV_COLORS.length], display:"flex", alignItems:"center", justifyContent:"center", fontSize:10, fontWeight:700, color:"#fff", flexShrink:0 }}>
                  {ini(l.emp)}
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:13, fontWeight:500, color:"#111827" }}>{l.emp}</div>
                  <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{l.dept}</div>
                </div>
                <div style={{ textAlign:"right" }}>
                  <span style={{ background:c.bg, color:c.text, fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:20 }}>{l.type}</span>
                  <div style={{ fontSize:10, color:"#9ca3af", marginTop:3 }}>{l.from} → {l.to}</div>
                </div>
              </div>
            );
          })
      }
    </div>
  );
}

/* ── More Modal ── */
function MoreModal({ dateStr, leaves, onClose }) {
  if (!dateStr) return null;
  const d = new Date(dateStr);
  const label = d.toLocaleDateString("en-US", { month:"long", day:"numeric", year:"numeric" });
  return (
    <div style={S.overlay}>
      <div style={S.modal}>
        <h3 style={{ fontSize:15, fontWeight:600, color:"#111827", marginBottom:12 }}>{label} — {leaves.length} leaves</h3>
        {leaves.map((l, i) => {
          const c = LEAVE_COLORS[l.type] || { bg:"#f3f4f6", text:"#374151" };
          return (
            <div key={l.id} style={{ display:"flex", alignItems:"center", gap:8, padding:"9px 0", borderBottom:"1px solid #f3f4f6", fontSize:13 }}>
              <div style={{ width:26, height:26, borderRadius:"50%", background:AV_COLORS[i%AV_COLORS.length], display:"flex", alignItems:"center", justifyContent:"center", fontSize:9, fontWeight:700, color:"#fff" }}>{ini(l.emp)}</div>
              <div style={{ flex:1 }}>
                <div style={{ fontWeight:500, color:"#111827" }}>{l.emp}</div>
                <div style={{ fontSize:11, color:"#9ca3af" }}>{l.dept}</div>
              </div>
              <span style={{ background:c.bg, color:c.text, fontSize:10, fontWeight:600, padding:"2px 8px", borderRadius:20 }}>{l.type}</span>
            </div>
          );
        })}
        <button onClick={onClose} style={{ padding:"8px 16px", background:"#f3f4f6", color:"#374151", border:"1px solid #e5e7eb", borderRadius:8, fontSize:12, fontWeight:500, cursor:"pointer", marginTop:14 }}>Close</button>
      </div>
    </div>
  );
}

/* ── Main ── */
export default function LeaveCalendar() {
  const today = new Date();
  const [year,       setYear      ] = useState(today.getFullYear());
  const [month,      setMonth     ] = useState(today.getMonth());
  const [deptF,      setDeptF     ] = useState("");
  const [typeF,      setTypeF     ] = useState("");
  const [selectedDate, setSelected] = useState(null);
  const [moreDate,   setMoreDate  ] = useState(null);

  const changeMonth = (dir) => {
    let m = month + dir, y = year;
    if (m < 0)  { m = 11; y--; }
    if (m > 11) { m = 0;  y++; }
    setMonth(m); setYear(y);
  };

  const goToday = () => { setYear(today.getFullYear()); setMonth(today.getMonth()); };

  const getLeavesForDate = (dateStr) =>
    INIT_LEAVES.filter(l => {
      const inRange   = dateRange(l.from, l.to).includes(dateStr);
      const matchDept = !deptF || l.dept === deptF;
      const matchType = !typeF || l.type === typeF;
      return inRange && matchDept && matchType;
    });

  // Build calendar cells
  const firstDay  = new Date(year, month, 1);
  const lastDay   = new Date(year, month + 1, 0);
  const startDow  = firstDay.getDay();
  const totalDays = lastDay.getDate();
  const prevLast  = new Date(year, month, 0).getDate();

  const cells = [];
  // Prev month
  for (let i = startDow - 1; i >= 0; i--)
    cells.push({ day: prevLast - i, isCurrentMonth: false, dateStr: null });
  // Current month
  for (let d = 1; d <= totalDays; d++) {
    const dateStr = `${year}-${pad(month + 1)}-${pad(d)}`;
    const isToday = today.getFullYear()===year && today.getMonth()===month && today.getDate()===d;
    cells.push({ day: d, isCurrentMonth: true, dateStr, isToday, leaves: getLeavesForDate(dateStr) });
  }
  // Next month
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++)
    cells.push({ day: d, isCurrentMonth: false, dateStr: null });

  const selectedLeaves = selectedDate ? getLeavesForDate(selectedDate) : [];
  const moreLeaves     = moreDate     ? getLeavesForDate(moreDate)     : [];

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{ marginBottom:20 }}>
        <h1 style={{ fontSize:18, fontWeight:600, color:"#111827" }}>Leave Calendar</h1>
        <p style={{ fontSize:12, color:"#9ca3af", marginTop:3 }}>Visual overview of all employee leaves across the month</p>
      </div>

      {/* Top bar */}
      <div style={S.topBar}>
        <div style={{ display:"flex", alignItems:"center", gap:8 }}>
          <button style={S.navBtn} onClick={() => changeMonth(-1)}>← Prev</button>
          <span style={S.monthTitle}>{MONTHS[month]} {year}</span>
          <button style={S.navBtn} onClick={() => changeMonth(1)}>Next →</button>
        </div>
        <div style={{ display:"flex", gap:8, alignItems:"center", flexWrap:"wrap" }}>
          <select style={S.fsel} value={deptF} onChange={e=>setDeptF(e.target.value)}>
            <option value="">All Departments</option>
            {DEPARTMENTS.map(d=><option key={d}>{d}</option>)}
          </select>
          <select style={S.fsel} value={typeF} onChange={e=>setTypeF(e.target.value)}>
            <option value="">All Leave Types</option>
            {LEAVE_TYPES.map(t=><option key={t}>{t}</option>)}
          </select>
          <button style={S.todayBtn} onClick={goToday}>Today</button>
        </div>
      </div>

      {/* Legend */}
      <div style={{ display:"flex", gap:14, alignItems:"center", marginBottom:14, flexWrap:"wrap" }}>
        <span style={{ fontSize:12, fontWeight:600, color:"#6b7280" }}>Legend:</span>
        {Object.entries(LEAVE_COLORS).map(([name, c]) => (
          <div key={name} style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, color:"#374151" }}>
            <div style={{ width:10, height:10, borderRadius:3, background:c.bg, flexShrink:0 }}/>
            {name}
          </div>
        ))}
        <div style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, color:"#374151" }}>
          <div style={{ width:10, height:10, borderRadius:"50%", background:"#ef4444", flexShrink:0 }}/>
          Conflict
        </div>
      </div>

      {/* Calendar */}
      <div style={S.calCard}>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", background:"#f9fafb", borderBottom:"1px solid #f0f1f3" }}>
          {DAYS.map(d => <div key={d} style={S.dayHdr}>{d}</div>)}
        </div>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)" }}>
          {cells.map((cell, i) => (
            <CalCell
              key={i}
              day={cell.day}
              dateStr={cell.dateStr}
              isCurrentMonth={cell.isCurrentMonth}
              isToday={cell.isToday}
              leaves={cell.leaves || []}
              onSelect={setSelected}
              onMore={setMoreDate}
            />
          ))}
        </div>
      </div>

      {/* Detail panel */}
      <DetailPanel dateStr={selectedDate} leaves={selectedLeaves}/>

      {/* More modal */}
      <MoreModal dateStr={moreDate} leaves={moreLeaves} onClose={() => setMoreDate(null)}/>
    </div>
  );
}
