import { useState, useEffect, useRef } from "react";

/* ── Mock Data ── */
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const MONTHLY = {
  2025: [14,10,18,13,24,17,12,20,16,28,22,19],
  2024: [10, 8,14,11,18,13, 9,16,12,22,17,15],
};

const PIE_DATA = [
  { name:"Casual Leave",  abbr:"CL",  value:38, color:"#2563eb" },
  { name:"Sick Leave",    abbr:"SL",  value:32, color:"#9333ea" },
  { name:"Vacation",      abbr:"VL",  value:18, color:"#16a34a" },
  { name:"Study Leave",   abbr:"STL", value:12, color:"#b45309" },
];

const DEPT_DATA = [
  { name:"Engineering", leaves:22 },
  { name:"Operations",  leaves:20 },
  { name:"Finance",     leaves:18 },
  { name:"Sales",       leaves:16 },
  { name:"HR",          leaves:14 },
  { name:"Marketing",   leaves:10 },
  { name:"Design",      leaves:8  },
];

const DEPT_COLORS = ["#2563eb","#9333ea","#16a34a","#b45309","#dc2626","#0891b2","#65a30d"];

/* ── Styles ── */
const S = {
  page:       { background:"#f5f6fa", minHeight:"100vh", padding:24, fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
  filterBar:  { background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, padding:"12px 18px", marginBottom:16, display:"flex", alignItems:"center", gap:10, boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  fsel:       { padding:"7px 12px", border:"1.5px solid #e5e7eb", borderRadius:8, fontSize:13, color:"#111827", outline:"none", background:"#fff", cursor:"pointer" },
  grid:       { display:"grid", gridTemplateColumns:"1.6fr 1fr", gap:16, marginBottom:16 },
  card:       { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"18px 20px", boxShadow:"0 1px 3px rgba(0,0,0,.04)" },
  cardFull:   { background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, padding:"18px 20px", boxShadow:"0 1px 3px rgba(0,0,0,.04)", marginBottom:16 },
  ct:         { fontSize:14, fontWeight:600, color:"#111827", marginBottom:2 },
  cs:         { fontSize:11, color:"#9ca3af", marginBottom:16 },
};

/* ── Monthly Bar Chart ── */
function BarChart({ data }) {
  const max = Math.max(...data);
  const steps = [max, Math.round(max*0.66), Math.round(max*0.33), 0];
  return (
    <div style={{position:"relative", paddingLeft:28}}>
      {/* Y axis */}
      <div style={{position:"absolute",left:0,top:0,bottom:24,display:"flex",flexDirection:"column",justifyContent:"space-between",pointerEvents:"none"}}>
        {steps.map(s => <span key={s} style={{fontSize:10,color:"#d1d5db"}}>{s}</span>)}
      </div>
      {/* Bars */}
      <div style={{display:"flex",alignItems:"flex-end",gap:6,height:160,paddingBottom:24}}>
        {data.map((v,i) => {
          const h = Math.round((v/max)*130);
          const opacity = 0.5 + 0.5*(v/max);
          return (
            <div key={i} style={{display:"flex",flexDirection:"column",alignItems:"center",flex:1,height:"100%",justifyContent:"flex-end"}}>
              <span style={{fontSize:10,fontWeight:600,color:"#374151",marginBottom:3}}>{v}</span>
              <div style={{width:"100%",height:h,borderRadius:"5px 5px 0 0",background:"#2563eb",opacity,minWidth:18,cursor:"pointer",transition:"opacity .2s"}}
                title={`${MONTHS[i]}: ${v} leaves`}/>
              <span style={{fontSize:10,color:"#9ca3af",marginTop:5,textAlign:"center",whiteSpace:"nowrap"}}>{MONTHS[i]}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ── Donut Pie Chart ── */
function DonutChart() {
  const total = PIE_DATA.reduce((s,d) => s+d.value, 0);
  const cx=65, cy=65, r=50, ir=28;
  let start = 0;
  const slices = PIE_DATA.map(d => {
    const angle = (d.value/total)*2*Math.PI;
    const x1=cx+r*Math.sin(start),   y1=cy-r*Math.cos(start);
    const x2=cx+r*Math.sin(start+angle), y2=cy-r*Math.cos(start+angle);
    const ix1=cx+ir*Math.sin(start),  iy1=cy-ir*Math.cos(start);
    const ix2=cx+ir*Math.sin(start+angle),iy2=cy-ir*Math.cos(start+angle);
    const large = angle > Math.PI ? 1 : 0;
    const path = `M${ix1},${iy1} L${x1},${y1} A${r},${r} 0 ${large},1 ${x2},${y2} L${ix2},${iy2} A${ir},${ir} 0 ${large},0 ${ix1},${iy1}Z`;
    start += angle;
    return { ...d, path };
  });

  return (
    <div style={{display:"flex",alignItems:"center",gap:20}}>
      <svg width="130" height="130" viewBox="0 0 130 130" style={{flexShrink:0}}>
        {slices.map(s => <path key={s.name} d={s.path} fill={s.color} stroke="#fff" strokeWidth="1.5"/>)}
        <text x="65" y="62" textAnchor="middle" fontSize="11" fill="#9ca3af">Total</text>
        <text x="65" y="76" textAnchor="middle" fontSize="14" fontWeight="600" fill="#111827">{total}</text>
      </svg>
      <div style={{display:"flex",flexDirection:"column",gap:8}}>
        {PIE_DATA.map(d => (
          <div key={d.name} style={{display:"flex",alignItems:"center",gap:8,fontSize:12,color:"#374151"}}>
            <div style={{width:10,height:10,borderRadius:"50%",background:d.color,flexShrink:0}}/>
            <span>{d.name}</span>
            <span style={{fontWeight:600,color:"#111827",marginLeft:"auto",paddingLeft:12}}>
              {Math.round(d.value/total*100)}%
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Horizontal Bar Chart ── */
function HBarChart() {
  const max = Math.max(...DEPT_DATA.map(d=>d.leaves));
  return (
    <div>
      {DEPT_DATA.map((d,i) => (
        <div key={d.name} style={{display:"flex",alignItems:"center",gap:10,marginBottom:10}}>
          <div style={{fontSize:12,color:"#374151",width:110,flexShrink:0,textAlign:"right",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{d.name}</div>
          <div style={{flex:1,background:"#f3f4f6",borderRadius:20,height:10,overflow:"hidden"}}>
            <div style={{height:"100%",borderRadius:20,background:DEPT_COLORS[i%DEPT_COLORS.length],width:`${Math.round(d.leaves/max*100)}%`,transition:"width .6s ease"}}/>
          </div>
          <div style={{fontSize:11,fontWeight:600,color:"#374151",width:28,textAlign:"right"}}>{d.leaves}</div>
        </div>
      ))}
    </div>
  );
}

/* ── Main ── */
export default function Analytics() {
  const [year, setYear]   = useState(2025);
  const [dept, setDept]   = useState("");

  const data = MONTHLY[year] || MONTHLY[2025];

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={{marginBottom:20}}>
        <h1 style={{fontSize:18,fontWeight:600,color:"#111827"}}>Analytics & Charts</h1>
        <p style={{fontSize:12,color:"#9ca3af",marginTop:3}}>Visual overview of leave trends, usage and department distribution</p>
      </div>

      {/* Filter Bar */}
      <div style={S.filterBar}>
        <span style={{fontSize:12,color:"#6b7280",fontWeight:500}}>Filter by:</span>
        <select style={S.fsel} value={year} onChange={e=>setYear(Number(e.target.value))}>
          <option value={2025}>Year: 2025</option>
          <option value={2024}>Year: 2024</option>
        </select>
        <select style={S.fsel} value={dept} onChange={e=>setDept(e.target.value)}>
          <option value="">All Departments</option>
          {["Engineering","HR","Finance","Marketing","Sales","Design","Operations"].map(d=>(
            <option key={d}>{d}</option>
          ))}
        </select>
      </div>

      {/* Row 1 — Bar + Pie */}
      <div style={S.grid}>
        <div style={S.card}>
          <div style={S.ct}>Monthly leave trends</div>
          <div style={S.cs}>Total approved leaves per month — {year}</div>
          <BarChart data={data}/>
        </div>
        <div style={S.card}>
          <div style={S.ct}>Leave type usage</div>
          <div style={S.cs}>Distribution across all employees</div>
          <DonutChart/>
        </div>
      </div>

      {/* Row 2 — Dept horizontal bars */}
      <div style={S.cardFull}>
        <div style={S.ct}>Leave distribution by department</div>
        <div style={S.cs}>Total approved leaves per department this year</div>
        <HBarChart/>
      </div>
    </div>
  );
}
