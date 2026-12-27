import { useState, useEffect, useRef } from "react";
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import {
  getAdminNotifications,
  clearAdminNotifications,
  markNotificationRead,
} from "../api/notificationApi";

const NAV_ITEMS = [
  { path:"dashboard",      label:"Dashboard",     icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg> },
  { path:"departments",    label:"Departments",   icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg> },
  { path:"leave-types",    label:"Leave Types",   icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg> },
  { path:"employees",      label:"Employees",     icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg> },
  { path:"view-leaves",    label:"View Leaves",   icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg> },
  { path:"leave-calendar", label:"Leave Calendar",icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg> },
  { path:"analytics",      label:"Charts",        icon:<svg style={{width:18,height:18,stroke:"currentColor",fill:"none",strokeWidth:1.8,strokeLinecap:"round",strokeLinejoin:"round"}} viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg> },
];

const typeIcon = (type) => {
  const icons = {
    EMPLOYEE_REGISTERED: "👤",
    LEAVE_APPLIED:       "📋",
    LEAVE_APPROVED:      "✓",
    LEAVE_REJECTED:      "✕",
    EMPLOYEE_VERIFIED:   "✓",
    EMPLOYEE_DECLINED:   "✕",
  };
  return icons[type] || "🔔";
};

const typeColor = (type) => {
  if (["LEAVE_APPROVED","EMPLOYEE_VERIFIED"].includes(type)) return "#16a34a";
  if (["LEAVE_REJECTED","EMPLOYEE_DECLINED"].includes(type)) return "#dc2626";
  return "#2563eb";
};

// ✅ Bell shake animation injected once
const bellStyle = `
  @keyframes bellShake {
    0%,100%{transform:rotate(0)}
    15%{transform:rotate(18deg)}
    30%{transform:rotate(-16deg)}
    45%{transform:rotate(12deg)}
    60%{transform:rotate(-8deg)}
    75%{transform:rotate(4deg)}
  }
  .bell-shake { animation: bellShake 0.7s ease; }
`;

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed,    setCollapsed   ] = useState(false);
  const [showBell,     setShowBell    ] = useState(false);
  const [showProfile,  setShowProfile ] = useState(false);
  const [notifications,setNotifications] = useState([]);
  const [bellAnim,     setBellAnim    ] = useState(false);
  const prevUnread = useRef(0);
  const bellRef    = useRef();
  const profileRef = useRef();

  const unread = notifications.filter(n => !n.read).length;

  const fetchNotifications = () => {
    getAdminNotifications()
      .then(res => {
        setNotifications(res.data);
        const newUnread = res.data.filter(n => !n.read).length;
        // ✅ Shake bell only when new unread notifications arrive
        if (newUnread > prevUnread.current) {
          setBellAnim(true);
          setTimeout(() => setBellAnim(false), 700);
        }
        prevUnread.current = newUnread;
      })
      .catch(err => console.error("Notifications error:", err));
  };

  useEffect(() => {
    fetchNotifications();
    // ✅ 20s interval as originally planned
    const interval = setInterval(fetchNotifications, 20000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleClick = (e) => {
      if (bellRef.current && !bellRef.current.contains(e.target)) setShowBell(false);
      if (profileRef.current && !profileRef.current.contains(e.target)) setShowProfile(false);
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const handleNotifClick = async (n) => {
    if (!n.read) {
      await markNotificationRead(n.id);
      setNotifications(prev => prev.map(x => x.id===n.id ? {...x, read:true} : x));
    }
  };

  const handleClearAll = async () => {
    await clearAdminNotifications();
    setNotifications([]);
    prevUnread.current = 0;
  };

  const handleLogout = () => { logout(); navigate("/"); };

  const today = new Date().toLocaleDateString("en-US", { weekday:"short", year:"numeric", month:"short", day:"numeric" });

  const S = {
    layout:  { display:"flex", height:"100vh", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", background:"#f5f6fa" },
    sidebar: { width: collapsed ? 64 : 220, background:"#fff", borderRight:"1px solid #e5e7eb", display:"flex", flexDirection:"column", transition:"width .2s", flexShrink:0 },
    brand:   { padding: collapsed ? "18px 0" : "18px 16px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", gap:10, overflow:"hidden" },
    nav:     { flex:1, padding:"12px 8px", overflowY:"auto" },
    main:    { flex:1, display:"flex", flexDirection:"column", overflow:"hidden" },
    topbar:  { background:"#fff", borderBottom:"1px solid #e5e7eb", padding:"0 20px", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 },
    content: { flex:1, overflowY:"auto" },
    logout:  { padding: collapsed ? "14px 0" : "14px 16px", borderTop:"1px solid #f3f4f6", display:"flex", alignItems:"center", gap:10, cursor:"pointer", color:"#ef4444", fontSize:13, fontWeight:500 },
  };

  const ini = (n) => n?.split(" ").map(w=>w[0]).join("").toUpperCase().slice(0,2) || "AD";

  return (
    <div style={S.layout}>
      {/* ✅ Inject bell animation CSS once */}
      <style>{bellStyle}</style>

      {/* ── SIDEBAR ── */}
      <div style={S.sidebar}>
        <div style={S.brand}>
          <div style={{ width:32, height:32, background:"#2563eb", borderRadius:8, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <svg style={{ width:16, height:16, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>
          </div>
          {!collapsed && (
            <div style={{ overflow:"hidden" }}>
              <div style={{ fontSize:14, fontWeight:600, color:"#111827", whiteSpace:"nowrap" }}>ELMS</div>
              <div style={{ fontSize:11, color:"#9ca3af" }}>Leave Management</div>
            </div>
          )}
        </div>

        {!collapsed && <div style={{ padding:"16px 16px 6px", fontSize:10, fontWeight:600, color:"#9ca3af", letterSpacing:".6px" }}>MENU</div>}

        <nav style={S.nav}>
          {NAV_ITEMS.map(item => (
            <NavLink key={item.path} to={item.path}
              style={({ isActive }) => ({
                display:"flex", alignItems:"center", gap:10, padding: collapsed ? "10px 0" : "10px 12px",
                justifyContent: collapsed ? "center" : "flex-start",
                borderRadius:9, marginBottom:2, textDecoration:"none",
                background: isActive ? "#eff6ff" : "transparent",
                color: isActive ? "#2563eb" : "#6b7280", fontSize:13, fontWeight: isActive ? 600 : 400,
                transition:"all .15s",
              })}>
              {item.icon}
              {!collapsed && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div style={S.logout} onClick={handleLogout}>
          <svg style={{ width:18, height:18, stroke:"currentColor", fill:"none", strokeWidth:1.8, strokeLinecap:"round", strokeLinejoin:"round", flexShrink:0 }} viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
          {!collapsed && <span>Logout</span>}
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={S.main}>
        <div style={S.topbar}>
          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <button onClick={() => setCollapsed(!collapsed)} style={{ background:"none", border:"none", cursor:"pointer", color:"#6b7280", padding:4, display:"flex", alignItems:"center" }}>
              <svg style={{ width:20, height:20, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round" }} viewBox="0 0 24 24"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
            </button>
            <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>Leave Management</span>
          </div>

          <div style={{ display:"flex", alignItems:"center", gap:12 }}>
            <span style={{ fontSize:12, color:"#9ca3af" }}>{today}</span>

            {/* ✅ Bell with shake animation */}
            <div ref={bellRef} style={{ position:"relative" }}>
              <button onClick={() => setShowBell(!showBell)}
                className={bellAnim ? "bell-shake" : ""}
                style={{ background:"none", border:"none", cursor:"pointer", color:"#6b7280", padding:6, display:"flex", alignItems:"center", position:"relative" }}>
                <svg style={{ width:20, height:20, stroke:"currentColor", fill:"none", strokeWidth:1.8, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>
                {unread > 0 && (
                  <span style={{ position:"absolute", top:2, right:2, background:"#dc2626", color:"#fff", fontSize:9, fontWeight:700, width:16, height:16, borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center" }}>
                    {unread > 9 ? "9+" : unread}
                  </span>
                )}
              </button>

              {showBell && (
                <div style={{ position:"absolute", right:0, top:42, width:320, background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, boxShadow:"0 8px 32px rgba(0,0,0,.12)", zIndex:200, overflow:"hidden" }}>
                  <div style={{ padding:"12px 16px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <span style={{ fontSize:13, fontWeight:600, color:"#111827" }}>Notifications</span>
                    {notifications.length > 0 && (
                      <button onClick={handleClearAll} style={{ fontSize:11, color:"#2563eb", background:"none", border:"none", cursor:"pointer", fontWeight:500 }}>Clear all</button>
                    )}
                  </div>
                  <div style={{ maxHeight:320, overflowY:"auto" }}>
                    {notifications.length === 0 ? (
                      <div style={{ padding:"24px 16px", textAlign:"center", fontSize:13, color:"#9ca3af" }}>No notifications</div>
                    ) : notifications.map(n => (
                      <div key={n.id} onClick={() => handleNotifClick(n)}
                        style={{ padding:"11px 16px", borderBottom:"1px solid #f9fafb", display:"flex", alignItems:"flex-start", gap:10, cursor:"pointer", background: n.read ? "#fff" : "#f0f9ff", transition:"background .15s" }}
                        onMouseEnter={e => e.currentTarget.style.background="#f9fafb"}
                        onMouseLeave={e => e.currentTarget.style.background = n.read ? "#fff" : "#f0f9ff"}>
                        <span style={{ fontSize:16, flexShrink:0, color:typeColor(n.type) }}>{typeIcon(n.type)}</span>
                        <div style={{ flex:1 }}>
                          <div style={{ fontSize:12, color:"#374151", lineHeight:1.5 }}>{n.message}</div>
                          <div style={{ fontSize:10, color:"#9ca3af", marginTop:3 }}>{new Date(n.createdAt).toLocaleString()}</div>
                        </div>
                        {!n.read && <div style={{ width:7, height:7, borderRadius:"50%", background:"#2563eb", flexShrink:0, marginTop:4 }}/>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile */}
            <div ref={profileRef} style={{ position:"relative" }}>
              <button onClick={() => setShowProfile(!showProfile)} style={{ width:34, height:34, borderRadius:"50%", background:"#2563eb", border:"none", cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:700, color:"#fff" }}>
                {ini(user?.name)}
              </button>

              {showProfile && (
                <div style={{ position:"absolute", right:0, top:42, width:240, background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, boxShadow:"0 8px 32px rgba(0,0,0,.12)", zIndex:200, overflow:"hidden" }}>
                  <div style={{ padding:"14px 16px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:38, height:38, borderRadius:"50%", background:"#2563eb", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", flexShrink:0 }}>{ini(user?.name)}</div>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{user?.name || "Admin"}</div>
                      <div style={{ fontSize:11, color:"#9ca3af" }}>{user?.email || "admin@company.com"}</div>
                      <span style={{ fontSize:10, fontWeight:600, background:"#eff6ff", color:"#2563eb", padding:"2px 8px", borderRadius:20, marginTop:4, display:"inline-block" }}>Admin</span>
                    </div>
                  </div>
                  <div style={{ padding:"8px" }}>
                    <button onClick={handleLogout} style={{ width:"100%", padding:"9px 12px", background:"none", border:"none", cursor:"pointer", color:"#ef4444", fontSize:12, fontWeight:500, textAlign:"left", borderRadius:8, display:"flex", alignItems:"center", gap:8 }}>
                      <svg style={{ width:14, height:14, stroke:"currentColor", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>
                      Logout
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        <div style={S.content}>
          <Outlet/>
        </div>
      </div>
    </div>
  );
}