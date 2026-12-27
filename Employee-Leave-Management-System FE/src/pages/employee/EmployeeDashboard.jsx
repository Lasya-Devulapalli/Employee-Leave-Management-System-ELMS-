import { useState, useEffect, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../api/config";

const REFRESH_INTERVAL = 60; // seconds

const LEAVE_TOTALS  = { CL: 10, SL: 10, EL: 15, STL: 30 };
const LEAVE_DISPLAY = [
  { key: "CL",  label: "Casual Leave",  color: "#2563eb", bg: "#eff6ff" },
  { key: "SL",  label: "Sick Leave",    color: "#9333ea", bg: "#f3e8ff" },
  { key: "EL",  label: "Earned Leave",  color: "#16a34a", bg: "#dcfce7" },
  { key: "STL", label: "Study Leave",   color: "#b45309", bg: "#fef9c3" },
];

const mapLeaveType = (t) => {
  const m = { CL: "Casual Leave (CL)", SL: "Sick Leave (SL)", EL: "Earned Leave (EL)", STL: "Study Leave (STL)", LWP: "Leave Without Pay (LWP)" };
  return m[(t || "").toUpperCase()] || t || "—";
};

const statusStyle = (s) => {
  const u = (s || "").toUpperCase();
  return u === "APPROVED" ? { background: "#dcfce7", color: "#16a34a", fontSize: 10, fontWeight: 600, padding: "2px 9px", borderRadius: 20 }
       : u === "PENDING"  ? { background: "#fef9c3", color: "#854d0e", fontSize: 10, fontWeight: 600, padding: "2px 9px", borderRadius: 20 }
       :                    { background: "#fee2e2", color: "#dc2626", fontSize: 10, fontWeight: 600, padding: "2px 9px", borderRadius: 20 };
};

export default function EmployeeDashboard() {
  const navigate   = useNavigate();
  const { user }   = useAuth();
  const employeeId = user?.id;

  const [leaves,     setLeaves    ] = useState([]);
  const [loading,    setLoading   ] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [countdown,  setCountdown ] = useState(REFRESH_INTERVAL);
  const [lastUpdated,setLastUpdated] = useState(null);

  const countdownRef = useRef(null);
  const autoRef      = useRef(null);

  const fetchLeaves = useCallback(async (silent = false) => {
    if (!employeeId) { setLoading(false); return; }
    if (silent) setRefreshing(true);
    else        setLoading(true);

    try {
      const r = await fetch(`${API_BASE_URL}/leaves/employee/${employeeId}`);
      const data = r.ok ? await r.json() : [];
      setLeaves(data);
      setLastUpdated(new Date());
    } catch (_) {
      // keep old data on network error
    } finally {
      setLoading(false);
      setRefreshing(false);
      setCountdown(REFRESH_INTERVAL);
    }
  }, [employeeId]);

  // Initial fetch
  useEffect(() => {
    fetchLeaves(false);
  }, [fetchLeaves]);

  // Auto-refresh timer
  useEffect(() => {
    autoRef.current = setInterval(() => fetchLeaves(true), REFRESH_INTERVAL * 1000);
    return () => clearInterval(autoRef.current);
  }, [fetchLeaves]);

  // Countdown ticker
  useEffect(() => {
    countdownRef.current = setInterval(() => {
      setCountdown(c => (c <= 1 ? REFRESH_INTERVAL : c - 1));
    }, 1000);
    return () => clearInterval(countdownRef.current);
  }, []);

  const handleManualRefresh = () => {
    clearInterval(autoRef.current);
    fetchLeaves(false);
    autoRef.current = setInterval(() => fetchLeaves(true), REFRESH_INTERVAL * 1000);
  };

  const norm     = s => (s || "").toUpperCase();
  const pending  = leaves.filter(l => norm(l.status) === "PENDING").length;
  const approved = leaves.filter(l => norm(l.status) === "APPROVED").length;
  const rejected = leaves.filter(l => norm(l.status) === "REJECTED").length;

  const leaveUsed = {};
  leaves.filter(l => norm(l.status) === "APPROVED").forEach(l => {
    const key = norm(l.leaveType);
    if (LEAVE_TOTALS[key] !== undefined)
      leaveUsed[key] = (leaveUsed[key] || 0) + (l.days || 0);
  });

  const leaveBalance   = LEAVE_DISPLAY.map(l => ({ ...l, total: LEAVE_TOTALS[l.key], used: leaveUsed[l.key] || 0, remaining: LEAVE_TOTALS[l.key] - (leaveUsed[l.key] || 0) }));
  const totalRemaining = leaveBalance.reduce((s, b) => s + b.remaining, 0);
  const recentLeaves   = [...leaves].sort((a, b) => new Date(b.appliedOn || 0) - new Date(a.appliedOn || 0)).slice(0, 5);

  const progress = ((REFRESH_INTERVAL - countdown) / REFRESH_INTERVAL) * 100;

  const S = {
    page: { background: "#f5f6fa", minHeight: "100vh", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card: { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
    th:   { fontSize: 11, fontWeight: 600, color: "#9ca3af", textAlign: "left", padding: "9px 14px", borderBottom: "1px solid #f3f4f6", background: "#f9fafb", letterSpacing: ".3px" },
    td:   { fontSize: 12, color: "#374151", padding: "10px 14px", borderBottom: "1px solid #f9fafb", verticalAlign: "middle" },
  };

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={{ marginBottom: 22, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h1 style={{ fontSize: 18, fontWeight: 600, color: "#111827" }}>Welcome back, {user?.name || "Employee"} 👋</h1>
          <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>Here's your leave summary for today</p>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {/* Last updated */}
          {lastUpdated && (
            <span style={{ fontSize: 11, color: "#9ca3af" }}>
              Updated {lastUpdated.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
            </span>
          )}

          {/* Countdown ring */}
          <button
            onClick={handleManualRefresh}
            title={`Auto-refreshes in ${countdown}s`}
            style={{ display: "flex", alignItems: "center", gap: 8, padding: "7px 14px", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: 9, fontSize: 13, cursor: "pointer", fontWeight: 500 }}>
            <svg width="18" height="18" viewBox="0 0 36 36" style={{ flexShrink: 0 }}>
              <circle cx="18" cy="18" r="15" fill="none" stroke="#bfdbfe" strokeWidth="3" />
              <circle
                cx="18" cy="18" r="15"
                fill="none" stroke="#2563eb" strokeWidth="3"
                strokeDasharray={`${2 * Math.PI * 15}`}
                strokeDashoffset={`${2 * Math.PI * 15 * (1 - progress / 100)}`}
                strokeLinecap="round"
                transform="rotate(-90 18 18)"
                style={{ transition: "stroke-dashoffset 1s linear" }}
              />
              <text x="18" y="22" textAnchor="middle" fontSize="12" fill="#2563eb" fontWeight="bold">
                {refreshing ? "↻" : countdown}
              </text>
            </svg>
            {refreshing ? "Refreshing…" : "Refresh"}
          </button>

          <button onClick={() => navigate("/employee/apply-leave")}
            style={{ padding: "9px 18px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 7 }}>
            <svg style={{ width: 14, height: 14, stroke: "#fff", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>
            Apply Leave
          </button>
        </div>
      </div>

      {/* Thin progress bar */}
      <div style={{ height: 3, background: "#e5e7eb", borderRadius: 2, marginBottom: 20, overflow: "hidden" }}>
        <div style={{
          height: "100%",
          background: "linear-gradient(90deg, #2563eb, #60a5fa)",
          borderRadius: 2,
          width: `${progress}%`,
          transition: "width 1s linear"
        }} />
      </div>

      {/* Stat cards */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 14, marginBottom: 22 }}>
        {[
          { label: "Leave Balance",   value: loading ? "…" : totalRemaining, sub: "days remaining",    bg: "#eff6ff", color: "#2563eb", path: "/employee/profile"       },
          { label: "Pending Leaves",  value: loading ? "…" : pending,        sub: "awaiting approval", bg: "#fef9c3", color: "#b45309", path: "/employee/leave-status"  },
          { label: "Approved Leaves", value: loading ? "…" : approved,       sub: "this year",         bg: "#dcfce7", color: "#16a34a", path: "/employee/leave-history" },
          { label: "Rejected Leaves", value: loading ? "…" : rejected,       sub: "this year",         bg: "#fee2e2", color: "#dc2626", path: "/employee/leave-history" },
        ].map(s => (
          <div key={s.label} onClick={() => navigate(s.path)}
            style={{ ...S.card, padding: "16px 18px", display: "flex", alignItems: "center", gap: 13, cursor: "pointer", opacity: refreshing ? 0.7 : 1, transition: "opacity .3s, transform .12s, box-shadow .12s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 4px 14px rgba(0,0,0,.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "none"; e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,.04)"; }}>
            <div style={{ width: 42, height: 42, borderRadius: 11, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: s.color }}>{s.value}</span>
            </div>
            <div>
              <div style={{ fontSize: 20, fontWeight: 700, color: "#111827", lineHeight: 1 }}>{s.value}</div>
              <div style={{ fontSize: 12, fontWeight: 500, color: "#374151", marginTop: 2 }}>{s.label}</div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>{s.sub}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Leave Balance + Recent */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1.6fr", gap: 18, marginBottom: 22 }}>
        <div style={{ ...S.card, padding: "18px 20px" }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 16 }}>Leave Balance</div>
          {leaveBalance.map(b => (
            <div key={b.key} style={{ marginBottom: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 5 }}>
                <span style={{ fontSize: 12, color: "#374151", fontWeight: 500 }}>{b.label}</span>
                <span style={{ fontSize: 12, color: "#6b7280" }}><strong style={{ color: "#111827" }}>{b.remaining}</strong> / {b.total}</span>
              </div>
              <div style={{ background: "#f3f4f6", borderRadius: 20, height: 7, overflow: "hidden" }}>
                <div style={{ height: "100%", borderRadius: 20, background: b.color, width: `${(b.remaining / b.total) * 100}%` }} />
              </div>
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 3 }}>
                <span style={{ fontSize: 10, color: "#9ca3af" }}>Used: {b.used}</span>
                <span style={{ fontSize: 10, color: "#9ca3af" }}>Left: {b.remaining}</span>
              </div>
            </div>
          ))}
        </div>

        <div style={{ ...S.card, overflow: "hidden" }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "14px 18px", borderBottom: "1px solid #f3f4f6" }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: "#111827" }}>Recent Leave Requests</span>
            <span onClick={() => navigate("/employee/leave-history")} style={{ fontSize: 12, color: "#2563eb", cursor: "pointer", fontWeight: 500 }}>View all</span>
          </div>
          {loading ? (
            <div style={{ textAlign: "center", padding: 32, color: "#9ca3af", fontSize: 13 }}>Loading...</div>
          ) : recentLeaves.length === 0 ? (
            <div style={{ textAlign: "center", padding: 32, color: "#d1d5db", fontSize: 13 }}>No leave requests yet</div>
          ) : (
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead><tr>{["Leave Type","From","To","Days","Status"].map(h=><th key={h} style={S.th}>{h}</th>)}</tr></thead>
              <tbody>
                {recentLeaves.map(l => (
                  <tr key={l.id} style={{ opacity: refreshing ? 0.6 : 1, transition: "opacity .3s" }}>
                    <td style={S.td}>{mapLeaveType(l.leaveType)}</td>
                    <td style={{ ...S.td, color: "#6b7280", fontSize: 11 }}>{l.fromDate || "—"}</td>
                    <td style={{ ...S.td, color: "#6b7280", fontSize: 11 }}>{l.toDate   || "—"}</td>
                    <td style={S.td}><span style={{ fontSize: 11, fontWeight: 600, background: "#f3f4f6", color: "#374151", padding: "2px 7px", borderRadius: 6 }}>{l.days || "?"}d</span></td>
                    <td style={S.td}><span style={statusStyle(l.status)}>{norm(l.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* Quick Actions */}
      <div style={{ ...S.card, padding: "18px 20px" }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 14 }}>Quick Actions</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
          {[
            { label: "Apply Leave",   icon: "📝", path: "/employee/apply-leave",   bg: "#eff6ff", color: "#2563eb" },
            { label: "Leave Status",  icon: "⏳", path: "/employee/leave-status",  bg: "#fef9c3", color: "#b45309" },
            { label: "Leave History", icon: "📋", path: "/employee/leave-history", bg: "#f3e8ff", color: "#9333ea" },
            { label: "My Profile",    icon: "👤", path: "/employee/profile",       bg: "#dcfce7", color: "#16a34a" },
          ].map(a => (
            <div key={a.label} onClick={() => navigate(a.path)}
              style={{ background: a.bg, borderRadius: 12, padding: "16px 14px", textAlign: "center", cursor: "pointer", transition: "all .15s" }}
              onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; }}
              onMouseLeave={e => { e.currentTarget.style.transform = "none"; }}>
              <div style={{ fontSize: 24, marginBottom: 8 }}>{a.icon}</div>
              <div style={{ fontSize: 12, fontWeight: 600, color: a.color }}>{a.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}