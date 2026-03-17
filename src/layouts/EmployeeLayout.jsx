import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { label:"Dashboard",    path:"/employee/dashboard",     icon:"grid"     },
  { label:"Apply Leave",  path:"/employee/apply-leave",   icon:"plus"     },
  { label:"Leave Status", path:"/employee/leave-status",  icon:"clock"    },
  { label:"Leave History",path:"/employee/leave-history", icon:"history"  },
  { label:"Profile",      path:"/employee/profile",       icon:"user"     },
];

const ic = { width:16, height:16, strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" };

const ICONS = {
  grid:    <svg style={ic} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  plus:    <svg style={ic} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="12" y1="11" x2="12" y2="17"/><line x1="9" y1="14" x2="15" y2="14"/></svg>,
  clock:   <svg style={ic} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
  history: <svg style={ic} viewBox="0 0 24 24"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-4.95"/></svg>,
  user:    <svg style={ic} viewBox="0 0 24 24"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>,
  logout:  <svg style={ic} viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
  bell:    <svg style={ic} viewBox="0 0 24 24"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>,
};

const INIT_NOTIFS = [
  { id:1, message:"Your Sick Leave was approved by admin",      time:"2 hrs ago",  type:"approved" },
  { id:2, message:"Your Casual Leave request is under review",  time:"1 day ago",  type:"pending"  },
  { id:3, message:"Your Earned Leave was rejected",             time:"3 days ago", type:"rejected", reason:"Insufficient balance" },
];

const NOTIF_STYLE = {
  approved: { bg:"#dcfce7", color:"#16a34a", icon:"✓" },
  pending:  { bg:"#fef9c3", color:"#b45309", icon:"⏳" },
  rejected: { bg:"#fee2e2", color:"#dc2626", icon:"✕" },
};

export default function EmployeeLayout() {
  const [collapsed,     setCollapsed    ] = useState(false);
  const [profileOpen,   setProfileOpen  ] = useState(false);
  const [notifOpen,     setNotifOpen    ] = useState(false);
  const [notifications, setNotifications] = useState(INIT_NOTIFS);

  const profileRef = useRef(null);
  const notifRef   = useRef(null);
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => { logout(); navigate("/"); };
  const pageTitle = NAV_ITEMS.find(n => location.pathname === n.path)?.label || "Dashboard";
  const unread = notifications.length;

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const dismissNotif = (id) => setNotifications(n => n.filter(x => x.id !== id));
  const clearAll     = ()   => setNotifications([]);

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f5f6fa", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", overflow:"hidden" }}>

      {/* ── SIDEBAR ── */}
      <div style={{ width:collapsed?60:232, minWidth:collapsed?60:232, background:"#fff", borderRight:"1px solid #e5e7eb", display:"flex", flexDirection:"column", transition:"width .2s,min-width .2s", overflow:"hidden" }}>

        {/* Brand */}
        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"16px 14px", borderBottom:"1px solid #f0f1f3", minHeight:60 }}>
          <div style={{ width:34, height:34, minWidth:34, background:"#2563eb", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg style={{ width:18, height:18, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>
          {!collapsed && (
            <div>
              <div style={{ fontSize:13, fontWeight:600, color:"#111827", whiteSpace:"nowrap" }}>ELMS</div>
              <div style={{ fontSize:10, color:"#9ca3af", whiteSpace:"nowrap" }}>Employee Portal</div>
            </div>
          )}
        </div>

        {/* Nav items */}
        <div style={{ padding:"10px 8px 4px", flex:1, overflowY:"auto" }}>
          {!collapsed && <div style={{ fontSize:10, fontWeight:600, color:"#c4c9d8", letterSpacing:".8px", padding:"0 8px 6px" }}>MENU</div>}
          {NAV_ITEMS.map(item => {
            const active = location.pathname === item.path;
            return (
              <div key={item.path} onClick={() => navigate(item.path)}
                style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:8, cursor:"pointer", marginBottom:2, background:active?"#e8f0fe":"transparent", whiteSpace:"nowrap", overflow:"hidden", transition:"background .12s" }}
                onMouseEnter={e=>{ if(!active) e.currentTarget.style.background="#f0f4ff"; }}
                onMouseLeave={e=>{ if(!active) e.currentTarget.style.background="transparent"; }}
              >
                <div style={{ width:22, height:22, minWidth:22, display:"flex", alignItems:"center", justifyContent:"center", stroke:active?"#2563eb":"#6b7280" }}>
                  {ICONS[item.icon]}
                </div>
                {!collapsed && <span style={{ fontSize:13, color:active?"#2563eb":"#374151", fontWeight:active?500:400 }}>{item.label}</span>}
              </div>
            );
          })}
        </div>

        {/* Logout */}
        <div style={{ padding:"10px 8px", borderTop:"1px solid #f0f1f3" }}>
          <div onClick={handleLogout}
            style={{ display:"flex", alignItems:"center", gap:10, padding:"9px 10px", borderRadius:8, cursor:"pointer", whiteSpace:"nowrap", overflow:"hidden" }}
            onMouseEnter={e=>e.currentTarget.style.background="#fff5f5"}
            onMouseLeave={e=>e.currentTarget.style.background="transparent"}
          >
            <div style={{ width:22, height:22, minWidth:22, display:"flex", alignItems:"center", justifyContent:"center", stroke:"#ef4444" }}>{ICONS.logout}</div>
            {!collapsed && <span style={{ fontSize:13, color:"#ef4444" }}>Logout</span>}
          </div>
        </div>
      </div>

      {/* ── MAIN ── */}
      <div style={{ flex:1, display:"flex", flexDirection:"column", overflow:"hidden", minWidth:0 }}>

        {/* Topbar */}
        <div style={{ height:60, minHeight:60, background:"#fff", borderBottom:"1px solid #e5e7eb", display:"flex", alignItems:"center", padding:"0 22px", gap:12 }}>

          <button onClick={() => setCollapsed(!collapsed)}
            style={{ width:34, height:34, border:"none", background:"#f5f6fa", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <svg style={{ width:16, height:16, stroke:"#6b7280", strokeWidth:2, fill:"none", strokeLinecap:"round" }} viewBox="0 0 24 24">
              <line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>
            </svg>
          </button>

          <span style={{ fontSize:15, fontWeight:600, color:"#111827" }}>{pageTitle}</span>

          <div style={{ marginLeft:"auto", display:"flex", alignItems:"center", gap:10 }}>
            <span style={{ fontSize:12, color:"#9ca3af" }}>
              {new Date().toLocaleDateString("en-IN",{ weekday:"short", day:"numeric", month:"short", year:"numeric" })}
            </span>

            {/* Notification bell */}
            <div ref={notifRef} style={{ position:"relative" }}>
              <button onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                style={{ width:34, height:34, border:"none", background:"#f5f6fa", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center" }}>
                <div style={{ stroke:"#6b7280" }}>{ICONS.bell}</div>
              </button>
              {unread > 0 && (
                <div style={{ position:"absolute", top:-4, right:-4, minWidth:18, height:18, background:"#dc2626", borderRadius:20, border:"2px solid #fff", display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px", pointerEvents:"none" }}>
                  <span style={{ fontSize:9, fontWeight:700, color:"#fff", lineHeight:1 }}>{unread}</span>
                </div>
              )}

              {notifOpen && (
                <div style={{ position:"absolute", top:44, right:0, background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, width:320, boxShadow:"0 8px 32px rgba(0,0,0,.14)", zIndex:200, overflow:"hidden" }}>
                  <div style={{ padding:"14px 16px 10px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
                    <span style={{ fontSize:14, fontWeight:600, color:"#111827" }}>Notifications
                      {unread > 0 && <span style={{ marginLeft:8, background:"#2563eb", color:"#fff", fontSize:10, fontWeight:700, padding:"1px 7px", borderRadius:20 }}>{unread}</span>}
                    </span>
                    {unread > 0 && <button onClick={clearAll} style={{ fontSize:11, color:"#2563eb", background:"none", border:"none", cursor:"pointer", fontWeight:500 }}>Clear all</button>}
                  </div>
                  <div style={{ maxHeight:300, overflowY:"auto" }}>
                    {notifications.length === 0 ? (
                      <div style={{ textAlign:"center", padding:"36px 20px", color:"#9ca3af", fontSize:13 }}>
                        <div style={{ fontSize:22, marginBottom:8 }}>🔔</div>
                        You're all caught up!
                      </div>
                    ) : notifications.map(n => {
                      const meta = NOTIF_STYLE[n.type] || NOTIF_STYLE.pending;
                      return (
                        <div key={n.id} style={{ display:"flex", alignItems:"flex-start", gap:10, padding:"11px 16px", borderBottom:"1px solid #f9fafb" }}>
                          <div style={{ width:32, height:32, borderRadius:8, background:meta.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, flexShrink:0, color:meta.color }}>{meta.icon}</div>
                          <div style={{ flex:1, minWidth:0 }}>
                            <div style={{ fontSize:12, fontWeight:500, color:"#111827", lineHeight:1.4, marginBottom:2 }}>{n.message}</div>
                            {n.reason && <div style={{ fontSize:11, color:"#9ca3af" }}>Reason: {n.reason}</div>}
                            <div style={{ fontSize:10, color:"#c4c9d8", marginTop:3 }}>{n.time}</div>
                          </div>
                          <button onClick={() => dismissNotif(n.id)} style={{ background:"none", border:"none", cursor:"pointer", color:"#d1d5db", fontSize:14, flexShrink:0 }}>✕</button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Profile avatar */}
            <div ref={profileRef} style={{ position:"relative" }}>
              <div onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                style={{ width:34, height:34, background:"#2563eb", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:600, color:"#fff", cursor:"pointer", userSelect:"none" }}>
                {user?.name?.slice(0,2).toUpperCase() || "EM"}
              </div>

              {profileOpen && (
                <div style={{ position:"absolute", top:42, right:0, background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, width:220, boxShadow:"0 8px 24px rgba(0,0,0,.12)", zIndex:200, overflow:"hidden" }}>
                  <div style={{ padding:"14px 16px", borderBottom:"1px solid #eee", display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:38, height:38, background:"#2563eb", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", flexShrink:0 }}>
                      {user?.name?.slice(0,2).toUpperCase() || "EM"}
                    </div>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{user?.name || "Employee"}</div>
                      <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{user?.email || "emp@company.com"}</div>
                    </div>
                  </div>
                  <div style={{ padding:"8px 16px", borderBottom:"1px solid #eee" }}>
                    <span style={{ background:"#dcfce7", color:"#16a34a", fontSize:11, fontWeight:600, padding:"3px 9px", borderRadius:20 }}>Employee</span>
                  </div>
                  <div onClick={() => { navigate("/employee/profile"); setProfileOpen(false); }}
                    style={{ padding:"10px 16px", cursor:"pointer", fontSize:13, color:"#374151", display:"flex", alignItems:"center", gap:8 }}
                    onMouseEnter={e=>e.currentTarget.style.background="#f5f7ff"}
                    onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
                    <div style={{ stroke:"#6b7280", display:"flex", alignItems:"center" }}>{ICONS.user}</div>
                    My Profile
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Page content */}
        <div style={{ flex:1, overflowY:"auto" }}>
          <Outlet />
        </div>
      </div>
    </div>
  );
}