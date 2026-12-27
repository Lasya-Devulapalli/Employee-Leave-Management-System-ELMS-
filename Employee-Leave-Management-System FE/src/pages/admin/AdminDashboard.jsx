import useLiveData from "../../useLiveData";
import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../api/config";

const QUICK = [
  { label: "Add Department",     path: "/admin/departments", bg: "#f3e8ff", color: "#9333ea" },
  { label: "Manage Leave Types", path: "/admin/leave-types", bg: "#fef9c3", color: "#b45309" },
  { label: "Review Leaves",      path: "/admin/view-leaves", bg: "#dcfce7", color: "#16a34a" },
  { label: "View Charts",        path: "/admin/analytics",   bg: "#eff6ff", color: "#2563eb" },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [stats,      setStats     ] = useState(null);
  const [loading,    setLoading   ] = useState(true);

  const fetchStats = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);

    try {
      const [empRes, leaveRes] = await Promise.all([
        fetch(`${API_BASE_URL}/employees`),
        fetch(`${API_BASE_URL}/leaves`),
      ]);
      if (!empRes.ok || !leaveRes.ok) return;
      const employees = await empRes.json();
      const leaves = await leaveRes.json();

      const norm = s => (s || "").toUpperCase();
      setStats({
        totalEmployees: employees.filter(e => norm(e.status) === "VERIFIED").length,
        pendingEmps:    employees.filter(e => norm(e.status) === "PENDING").length,
        pendingLeaves:  leaves.filter(l => norm(l.status) === "PENDING").length,
        approvedLeaves: leaves.filter(l => norm(l.status) === "APPROVED").length,
        rejectedLeaves: leaves.filter(l => norm(l.status) === "REJECTED").length,
      });
    } catch (_) {
      if (!silent) setStats({ totalEmployees: 0, pendingEmps: 0, pendingLeaves: 0, approvedLeaves: 0, rejectedLeaves: 0 });
    } finally {
      setLoading(false);
    }
  }, []);

  useLiveData(fetchStats, fetchStats);

  const val = (v) => loading ? "…" : (v ?? 0);

  const STATS = [
    { label: "Total Employees",  value: val(stats?.totalEmployees), sub: stats?.pendingEmps > 0 ? `${stats.pendingEmps} pending approval` : "All verified", trendColor: "#16a34a", bg: "#eff6ff", color: "#2563eb", path: "/admin/employees"   },
    { label: "Pending Requests", value: val(stats?.pendingLeaves),  sub: "Awaiting your action",  trendColor: "#b45309", bg: "#fef9c3", color: "#b45309", path: "/admin/view-leaves" },
    { label: "Approved Leaves",  value: val(stats?.approvedLeaves), sub: "Total approved",         trendColor: "#16a34a", bg: "#dcfce7", color: "#16a34a", path: "/admin/view-leaves" },
    { label: "Rejected Leaves",  value: val(stats?.rejectedLeaves), sub: "Total rejected",         trendColor: "#dc2626", bg: "#fee2e2", color: "#dc2626", path: "/admin/view-leaves" },
  ];

  return (
    <div style={{ background: "#f5f6fa", minHeight: "100%", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" }}>

      {/* Header */}
      <div style={{ marginBottom: 28, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div>
          <h2 style={{ fontSize: 20, fontWeight: 600, color: "#111827", marginBottom: 4 }}>
            Welcome back, {user?.name || "Admin"}
          </h2>
          <p style={{ fontSize: 13, color: "#9ca3af" }}>Here's what's happening in your organisation today.</p>
        </div>

      </div>

      {/* Stat cards — Row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 16 }}>
        {STATS.slice(0, 2).map(s => <StatCard key={s.label} s={s} navigate={navigate} />)}
      </div>

      {/* Stat cards — Row 2 */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 16, marginBottom: 32 }}>
        {STATS.slice(2).map(s => <StatCard key={s.label} s={s} navigate={navigate} />)}
      </div>

      {/* Quick Actions */}
      <div style={{ fontSize: 14, fontWeight: 600, color: "#111827", marginBottom: 14 }}>Quick Actions</div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12 }}>
        {QUICK.map(q => (
          <div key={q.label} onClick={() => navigate(q.path)}
            style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "16px 14px", cursor: "pointer", display: "flex", flexDirection: "column", alignItems: "center", gap: 9, textAlign: "center" }}
            onMouseEnter={e => e.currentTarget.style.background = "#f0f4ff"}
            onMouseLeave={e => e.currentTarget.style.background = "#fff"}>
            <div style={{ width: 36, height: 36, borderRadius: 9, background: q.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ fontSize: 18, color: q.color, fontWeight: 700 }}>→</span>
            </div>
            <span style={{ fontSize: 12, color: "#374151", fontWeight: 500 }}>{q.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function StatCard({ s, navigate }) {
  return (
    <div onClick={() => navigate(s.path)}
      style={{ background: "#fff", borderRadius: 14, border: "1px solid #e5e7eb", padding: "22px 20px 18px", cursor: "pointer", display: "flex", flexDirection: "column", gap: 14, boxShadow: "0 1px 3px rgba(0,0,0,.04)", transition: "opacity .3s, box-shadow .15s, transform .15s" }}
      onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(37,99,235,.10)"; e.currentTarget.style.transform = "translateY(-2px)"; }}
      onMouseLeave={e => { e.currentTarget.style.boxShadow = "0 1px 3px rgba(0,0,0,.04)"; e.currentTarget.style.transform = "translateY(0)"; }}>
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between" }}>
        <div>
          <div style={{ fontSize: 30, fontWeight: 700, color: "#111827", lineHeight: 1 }}>{s.value}</div>
          <div style={{ fontSize: 13, color: "#6b7280", fontWeight: 500, marginTop: 4 }}>{s.label}</div>
        </div>
        <div style={{ width: 42, height: 42, borderRadius: 11, background: s.bg, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ fontSize: 20, color: s.color, fontWeight: 700 }}>#</span>
        </div>
      </div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <span style={{ fontSize: 12, fontWeight: 500, color: s.trendColor }}>{s.sub}</span>
        <span style={{ fontSize: 11, color: "#2563eb", fontWeight: 500 }}>View →</span>
      </div>
    </div>
  );
}