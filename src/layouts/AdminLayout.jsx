import { useState, useRef, useEffect } from "react";
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { label:"Dashboard",      path:"/admin/dashboard",      icon:"grid"     },
  { label:"Departments",    path:"/admin/departments",     icon:"home"     },
  { label:"Leave Types",    path:"/admin/leave-types",     icon:"file"     },
  { label:"Employees",      path:"/admin/employees",       icon:"users"    },
  { label:"View Leaves",    path:"/admin/view-leaves",     icon:"calendar", badge:8 },
  { label:"Leave Calendar", path:"/admin/leave-calendar",  icon:"calview"  },
  { label:"Charts",         path:"/admin/analytics",       icon:"bar"      },
];

var ic = { width:16, height:16, strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" };

const ICONS = {
  grid:    <svg style={ic} viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>,
  home:    <svg style={ic} viewBox="0 0 24 24"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
  file:    <svg style={ic} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>,
  users:   <svg style={ic} viewBox="0 0 24 24"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>,
  calendar:<svg style={ic} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>,
  calview: <svg style={ic} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h.01M12 14h.01M16 14h.01M8 18h.01M12 18h.01"/></svg>,
  bar:     <svg style={ic} viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
  logout:  <svg style={ic} viewBox="0 0 24 24"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>,
};

/* ── Mock Notifications ── */
const INIT_NOTIFICATIONS = [
  { id:1,  type:"leave_submitted",    read:false, time:"2 min ago",  message:"JP submitted a Sick Leave request",              sub:"Oct 21 – Oct 25 · 5 days" },
  { id:2,  type:"leave_submitted",    read:false, time:"15 min ago", message:"Priya submitted a Casual Leave request",          sub:"Nov 1 – Nov 2 · 2 days" },
  { id:3,  type:"leave_submitted",    read:false, time:"1 hr ago",   message:"Rahul submitted an Earned Leave request",         sub:"Nov 5 – Nov 8 · 4 days" },
  { id:4,  type:"emp_pending",        read:false, time:"2 hrs ago",  message:"New employee registration: Alice (AI & DS)",      sub:"Pending verification" },
  { id:5,  type:"emp_pending",        read:false, time:"3 hrs ago",  message:"New employee registration: Bob (AI & DS)",        sub:"Pending verification" },
  { id:6,  type:"leave_approved",     read:true,  time:"Yesterday",  message:"You approved JP's Casual Leave",                  sub:"Oct 18 – Oct 19" },
  { id:7,  type:"leave_approved",     read:true,  time:"Yesterday",  message:"You approved Alice's Study Leave",                sub:"Oct 18 – Oct 19" },
  { id:8,  type:"leave_rejected",     read:true,  time:"2 days ago", message:"You rejected Ajith's Leave Without Pay",          sub:"Reason: Insufficient leave balance" },
  { id:9,  type:"emp_verified",       read:true,  time:"3 days ago", message:"You verified JP (Computer Science)",              sub:"Account now active" },
  { id:10, type:"emp_verified",       read:true,  time:"4 days ago", message:"You verified Priya (Finance)",                    sub:"Account now active" },
];

const NOTIF_ICON = {
  leave_submitted: { bg:"#fef9c3", color:"#b45309", icon:"📋" },
  leave_approved:  { bg:"#dcfce7", color:"#16a34a", icon:"✓"  },
  leave_rejected:  { bg:"#fee2e2", color:"#dc2626", icon:"✕"  },
  emp_pending:     { bg:"#eff6ff", color:"#2563eb", icon:"👤" },
  emp_verified:    { bg:"#dcfce7", color:"#16a34a", icon:"✓"  },
};

/* ── Notification Dropdown ── */
function NotificationDropdown({ notifications, onMarkAll, onMarkOne, onClose }) {
  const unread = notifications.filter(n => !n.read).length;

  return (
    <div style={{ position:"absolute", top:44, right:0, background:"#fff", border:"1px solid #e5e7eb", borderRadius:14, width:340, boxShadow:"0 8px 32px rgba(0,0,0,.14)", zIndex:200, overflow:"hidden" }}>

      {/* Header */}
      <div style={{ padding:"14px 16px 10px", borderBottom:"1px solid #f3f4f6", display:"flex", alignItems:"center", justifyContent:"space-between" }}>
        <div>
          <span style={{ fontSize:14, fontWeight:600, color:"#111827" }}>Notifications</span>
          {unread > 0 && (
            <span style={{ marginLeft:8, background:"#2563eb", color:"#fff", fontSize:10, fontWeight:700, padding:"1px 7px", borderRadius:20 }}>{unread}</span>
          )}
        </div>
        {unread > 0 && (
          <button onClick={onMarkAll} style={{ fontSize:11, color:"#2563eb", background:"none", border:"none", cursor:"pointer", fontWeight:500 }}>
            Clear all
          </button>
        )}
      </div>

      {/* List */}
      <div style={{ maxHeight:380, overflowY:"auto" }}>
        {notifications.length === 0 ? (
          <div style={{ textAlign:"center", padding:"40px 20px", color:"#9ca3af", fontSize:13 }}>
            <div style={{ fontSize:24, marginBottom:8 }}>🔔</div>
            You're all caught up!
          </div>
        ) : notifications.map(n => {
          const meta = NOTIF_ICON[n.type] || NOTIF_ICON.leave_submitted;
          return (
            <div key={n.id} onClick={() => onMarkOne(n.id)}
              style={{ display:"flex", alignItems:"flex-start", gap:11, padding:"12px 16px", borderBottom:"1px solid #f9fafb", cursor:"pointer", background: n.read ? "#fff" : "#fafbff", transition:"background .12s" }}
              onMouseEnter={e => e.currentTarget.style.background="#f5f7ff"}
              onMouseLeave={e => e.currentTarget.style.background=n.read?"#fff":"#fafbff"}
            >
              {/* Icon */}
              <div style={{ width:34, height:34, borderRadius:9, background:meta.bg, display:"flex", alignItems:"center", justifyContent:"center", fontSize:14, flexShrink:0, marginTop:1 }}>
                <span style={{ color:meta.color, fontSize:13 }}>{meta.icon}</span>
              </div>
              {/* Content */}
              <div style={{ flex:1, minWidth:0 }}>
                <div style={{ fontSize:12, fontWeight: n.read ? 400 : 600, color:"#111827", lineHeight:1.4, marginBottom:2 }}>{n.message}</div>
                <div style={{ fontSize:11, color:"#9ca3af", lineHeight:1.4 }}>{n.sub}</div>
                <div style={{ fontSize:10, color:"#c4c9d8", marginTop:3 }}>{n.time}</div>
              </div>
              {/* Unread dot */}
              {!n.read && (
                <div style={{ width:7, height:7, borderRadius:"50%", background:"#2563eb", flexShrink:0, marginTop:4 }}/>
              )}
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div style={{ padding:"10px 16px", borderTop:"1px solid #f3f4f6", textAlign:"center" }}>
        <span style={{ fontSize:12, color:"#2563eb", cursor:"pointer", fontWeight:500 }}>View all notifications</span>
      </div>
    </div>
  );
}

/* ── Main Layout ── */
export default function AdminLayout() {
  const [collapsed,    setCollapsed   ] = useState(false);
  const [profileOpen,  setProfileOpen ] = useState(false);
  const [notifOpen,    setNotifOpen   ] = useState(false);
  const [notifications,setNotifications] = useState(INIT_NOTIFICATIONS);

  const profileRef = useRef(null);
  const notifRef   = useRef(null);
  const navigate   = useNavigate();
  const location   = useLocation();
  const { user, logout } = useAuth();

  const handleLogout = () => { logout(); navigate("/"); };
  const pageTitle = NAV_ITEMS.find(n => location.pathname === n.path)?.label || "Dashboard";
  const unreadCount = notifications.filter(n => !n.read).length;

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false);
      if (notifRef.current   && !notifRef.current.contains(e.target))   setNotifOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, []);

  const markAll  = () => setNotifications([]);
  const markOne  = (id) => setNotifications(notifications.filter(n => n.id !== id));

  return (
    <div style={{ display:"flex", height:"100vh", background:"#f5f6fa", fontFamily:"-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif", overflow:"hidden" }}>

      {/* ── SIDEBAR ── */}
      <div style={{ width:collapsed?60:232, minWidth:collapsed?60:232, background:"#fff", borderRight:"1px solid #e5e7eb", display:"flex", flexDirection:"column", transition:"width .2s, min-width .2s", overflow:"hidden" }}>

        <div style={{ display:"flex", alignItems:"center", gap:10, padding:"16px 14px", borderBottom:"1px solid #f0f1f3", minHeight:60 }}>
          <div style={{ width:34, height:34, minWidth:34, background:"#2563eb", borderRadius:9, display:"flex", alignItems:"center", justifyContent:"center" }}>
            <svg style={{ width:18, height:18, stroke:"#fff", fill:"none", strokeWidth:2, strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
              <rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>
            </svg>
          </div>
          {!collapsed && <div><div style={{ fontSize:13, fontWeight:600, color:"#111827", whiteSpace:"nowrap" }}>ELMS</div><div style={{ fontSize:10, color:"#9ca3af", whiteSpace:"nowrap" }}>Leave Management</div></div>}
        </div>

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
                {!collapsed && item.badge && <span style={{ marginLeft:"auto", background:"#fef3c7", color:"#92400e", fontSize:10, fontWeight:600, padding:"1px 7px", borderRadius:10 }}>{item.badge}</span>}
              </div>
            );
          })}
        </div>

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
        <div style={{ height:60, minHeight:60, background:"#fff", borderBottom:"1px solid #e5e7eb", display:"flex", alignItems:"center", padding:"0 22px", gap:12, position:"relative" }}>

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

            {/* ── NOTIFICATION BELL ── */}
            <div ref={notifRef} style={{ position:"relative" }}>
              <button
                onClick={() => { setNotifOpen(!notifOpen); setProfileOpen(false); }}
                style={{ width:34, height:34, border:"none", background:"#f5f6fa", borderRadius:8, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", position:"relative" }}
              >
                <svg style={{ width:16, height:16, stroke:"#6b7280", strokeWidth:2, fill:"none", strokeLinecap:"round", strokeLinejoin:"round" }} viewBox="0 0 24 24">
                  <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                  <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                </svg>
              </button>
              {unreadCount > 0 && (
                <div style={{ position:"absolute", top:-4, right:-4, minWidth:18, height:18, background:"#dc2626", borderRadius:20, border:"2px solid #fff", display:"flex", alignItems:"center", justifyContent:"center", padding:"0 4px", pointerEvents:"none" }}>
                  <span style={{ fontSize:9, fontWeight:700, color:"#fff", lineHeight:1 }}>{unreadCount > 9 ? "9+" : unreadCount}</span>
                </div>
              )}

              {notifOpen && (
                <NotificationDropdown
                  notifications={notifications}
                  onMarkAll={markAll}
                  onMarkOne={markOne}
                  onClose={() => setNotifOpen(false)}
                />
              )}
            </div>

            {/* ── PROFILE AVATAR ── */}
            <div ref={profileRef} style={{ position:"relative" }}>
              <div
                onClick={() => { setProfileOpen(!profileOpen); setNotifOpen(false); }}
                style={{ width:34, height:34, background:"#2563eb", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:12, fontWeight:600, color:"#fff", cursor:"pointer", userSelect:"none" }}
              >
                {user?.name?.slice(0,2).toUpperCase() || "AD"}
              </div>

              {profileOpen && (
                <div style={{ position:"absolute", top:42, right:0, background:"#fff", border:"1px solid #e5e7eb", borderRadius:12, width:220, boxShadow:"0 8px 24px rgba(0,0,0,.12)", zIndex:200, overflow:"hidden" }}>
                  <div style={{ padding:"14px 16px", borderBottom:"1px solid #eee", display:"flex", alignItems:"center", gap:10 }}>
                    <div style={{ width:38, height:38, background:"#2563eb", borderRadius:"50%", display:"flex", alignItems:"center", justifyContent:"center", fontSize:13, fontWeight:700, color:"#fff", flexShrink:0 }}>
                      {user?.name?.slice(0,2).toUpperCase() || "AD"}
                    </div>
                    <div>
                      <div style={{ fontSize:13, fontWeight:600, color:"#111827" }}>{user?.name || "Admin"}</div>
                      <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{user?.email || "admin@company.com"}</div>
                      <div style={{ fontSize:11, color:"#9ca3af", marginTop:1 }}>{user?.phone || "+91 98765 43210"}</div>
                    </div>
                  </div>
                  <div style={{ padding:"8px 16px", borderBottom:"1px solid #eee" }}>
                    <span style={{ background:"#e8f0fe", color:"#1e40af", fontSize:11, fontWeight:600, padding:"3px 9px", borderRadius:20 }}>Admin</span>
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