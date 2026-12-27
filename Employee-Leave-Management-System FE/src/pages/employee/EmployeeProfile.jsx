import useLiveData from "../../useLiveData";
import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import { API_BASE_URL } from "../../api/config";

const LEAVE_TOTALS = { CL: 10, SL: 10, EL: 15, STL: 30 };
const LEAVE_DISPLAY = [
  { key: "CL",  label: "Casual Leave",  color: "#2563eb", bg: "#eff6ff" },
  { key: "SL",  label: "Sick Leave",    color: "#9333ea", bg: "#f3e8ff" },
  { key: "EL",  label: "Earned Leave",  color: "#16a34a", bg: "#dcfce7" },
  { key: "STL", label: "Study Leave",   color: "#b45309", bg: "#fef9c3" },
];

function Toast({ show, message, isError }) {
  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, background: isError ? "#dc2626" : "#111827", color: "#fff", fontSize: 12, fontWeight: 500, padding: "10px 16px", borderRadius: 10, zIndex: 300, display: "flex", alignItems: "center", gap: 8, opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(6px)", transition: "all .3s", pointerEvents: "none" }}>
      <svg style={{ width: 13, height: 13, stroke: isError ? "#fca5a5" : "#4ade80", strokeWidth: 2.5, fill: "none", strokeLinecap: "round" }} viewBox="0 0 24 24">
        {isError ? <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></> : <polyline points="20 6 9 17 4 12"/>}
      </svg>
      {message}
    </div>
  );
}

export default function EmployeeProfile() {
  const { user, setUser } = useAuth();
  const employeeId = user?.id;

  const [editing,  setEditing ] = useState(false);
  const [saving,   setSaving  ] = useState(false);
  const [toast,    setToast   ] = useState({ show: false, message: "", isError: false });
  const [leaves,   setLeaves  ] = useState([]);
  const [form,     setForm    ] = useState(null);
  const [draft,    setDraft   ] = useState(null);
  const [pwForm,   setPwForm  ] = useState({ current: "", newPw: "", confirm: "" });
  const [pwSaving, setPwSaving] = useState(false);

  useEffect(() => {
    if (user) {
      const initial = { name: user.name || "", email: user.email || "", phone: user.phone || "", dept: user.department || "", role: user.role || "Employee", city: user.city || "", address: user.address || "" };
      setForm(initial); setDraft(initial);
    }
  }, [user]);

  useLiveData(() => {
    if (employeeId) return fetch(`${API_BASE_URL}/leaves/employee/${employeeId}`).then(r => r.ok ? r.json() : Promise.reject()).then(setLeaves).catch(() => {});
  }, employeeId);

  const showToast = (msg, isError = false) => { setToast({ show: true, message: msg, isError }); setTimeout(() => setToast(t => ({ ...t, show: false })), 3000); };

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/employees/${employeeId}`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: draft.name, phone: draft.phone, department: draft.dept, role: draft.role, city: draft.city, address: draft.address }),
      });
      if (!res.ok) throw new Error("Failed to update profile");
      const updated = await res.json();
      const merged = { ...JSON.parse(localStorage.getItem("employee") || "{}"), ...updated };
      localStorage.setItem("employee", JSON.stringify(merged));
      if (setUser) setUser(merged);
      const nf = { name: updated.name || draft.name, email: updated.email || draft.email, phone: updated.phone || draft.phone, dept: updated.department || draft.dept, role: updated.role || draft.role, city: updated.city || draft.city, address: updated.address || draft.address };
      setForm(nf); setDraft(nf); setEditing(false);
      showToast("Profile updated successfully");
    } catch (e) { showToast(e.message || "Failed to update", true); } finally { setSaving(false); }
  };

  const handlePasswordChange = async () => {
    if (!pwForm.current || !pwForm.newPw || !pwForm.confirm) { showToast("Please fill in all password fields", true); return; }
    if (pwForm.newPw !== pwForm.confirm) { showToast("New passwords do not match", true); return; }
    if (pwForm.newPw.length < 6) { showToast("New password must be at least 6 characters", true); return; }
    setPwSaving(true);
    try {
      const res = await fetch(`${API_BASE_URL}/employees/${employeeId}/change-password`, {
        method: "PUT", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword: pwForm.current, newPassword: pwForm.newPw }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to change password");
      setPwForm({ current: "", newPw: "", confirm: "" });
      showToast("Password changed successfully");
    } catch (e) { showToast(e.message || "Failed to change password", true); } finally { setPwSaving(false); }
  };

  // Compute leave balance using exact enum keys: CL, SL, EL, STL
  const leaveUsed = {};
  leaves.filter(l => (l.status || "").toUpperCase() === "APPROVED").forEach(l => {
    const key = (l.leaveType || "").toUpperCase();
    if (LEAVE_TOTALS[key] !== undefined) leaveUsed[key] = (leaveUsed[key] || 0) + (l.days || 0);
  });

  const leaveStats     = LEAVE_DISPLAY.map(l => ({ ...l, total: LEAVE_TOTALS[l.key], used: leaveUsed[l.key] || 0, remaining: LEAVE_TOTALS[l.key] - (leaveUsed[l.key] || 0) }));
  const totalRemaining = leaveStats.reduce((s, l) => s + l.remaining, 0);

  const S = {
    page:  { background: "#f5f6fa", minHeight: "100vh", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card:  { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
    label: { fontSize: 11, fontWeight: 600, color: "#9ca3af", letterSpacing: ".4px", marginBottom: 4, display: "block" },
    val:   { fontSize: 13, fontWeight: 500, color: "#111827" },
    inp:   { width: "100%", padding: "9px 12px", border: "1.5px solid #e5e7eb", borderRadius: 9, fontSize: 13, color: "#111827", outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
    sel:   { width: "100%", padding: "9px 12px", border: "1.5px solid #e5e7eb", borderRadius: 9, fontSize: 13, color: "#111827", outline: "none", background: "#fff", cursor: "pointer", boxSizing: "border-box" },
    field: { marginBottom: 16 },
    row:   { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
  };

  const ini = (n) => (n || "EM").split(" ").map(w => w[0]).join("").toUpperCase().slice(0, 2);

  if (!form) return <div style={{ padding: 40, textAlign: "center", color: "#9ca3af" }}>Loading profile...</div>;

  return (
    <div style={S.page}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: "#111827" }}>My Profile</h1>
        <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>View and manage your personal details and leave allocation</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 360px", gap: 18, alignItems: "start" }}>
        {/* LEFT */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>

          {/* Profile card */}
          <div style={{ ...S.card, padding: "24px 28px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 18, marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid #f3f4f6" }}>
              <div style={{ width: 72, height: 72, borderRadius: "50%", background: "#2563eb", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24, fontWeight: 700, color: "#fff", flexShrink: 0 }}>{ini(form.name)}</div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 20, fontWeight: 700, color: "#111827" }}>{form.name}</div>
                <div style={{ fontSize: 13, color: "#9ca3af", marginTop: 2 }}>{form.email}</div>
                <div style={{ marginTop: 8, display: "flex", gap: 8 }}>
                  <span style={{ background: "#dcfce7", color: "#16a34a", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>Active</span>
                  <span style={{ background: "#eff6ff", color: "#2563eb", fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 20 }}>{form.role}</span>
                </div>
              </div>
              {!editing && <button onClick={() => setEditing(true)} style={{ padding: "8px 18px", background: "#eff6ff", color: "#2563eb", border: "1px solid #bfdbfe", borderRadius: 9, fontSize: 13, fontWeight: 500, cursor: "pointer", flexShrink: 0 }}>✏️ Edit Profile</button>}
            </div>

            <div style={{ fontSize: 12, fontWeight: 600, color: "#9ca3af", letterSpacing: ".5px", marginBottom: 16 }}>EMPLOYEE DETAILS</div>

            {editing ? (
              <>
                <div style={S.row}>
                  <div style={S.field}><label style={S.label}>FULL NAME</label><input style={S.inp} value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} /></div>
                  <div style={S.field}><label style={S.label}>EMAIL</label><input style={{ ...S.inp, background: "#f9fafb", color: "#9ca3af" }} value={draft.email} disabled /></div>
                </div>
                <div style={S.row}>
                  <div style={S.field}><label style={S.label}>PHONE</label><input style={S.inp} type="tel" value={draft.phone} onChange={e => setDraft({ ...draft, phone: e.target.value })} /></div>
                  <div style={S.field}><label style={S.label}>DEPARTMENT</label>
                    <select style={S.sel} value={draft.dept} onChange={e => setDraft({ ...draft, dept: e.target.value })}>
                      {["Computer Science","AI & DS","Electronics","HR","Transport","Finance"].map(d => <option key={d}>{d}</option>)}
                    </select>
                  </div>
                </div>
                <div style={S.row}>
                  <div style={S.field}><label style={S.label}>CITY</label><input style={S.inp} value={draft.city} onChange={e => setDraft({ ...draft, city: e.target.value })} /></div>
                  <div style={S.field}><label style={S.label}>ADDRESS</label><input style={S.inp} value={draft.address} onChange={e => setDraft({ ...draft, address: e.target.value })} /></div>
                </div>
                <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
                  <button onClick={() => { setDraft({ ...form }); setEditing(false); }} disabled={saving} style={{ padding: "9px 20px", background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 9, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>Cancel</button>
                  <button onClick={handleSave} disabled={saving} style={{ padding: "9px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: saving ? 0.7 : 1 }}>{saving ? "Saving..." : "Save Changes"}</button>
                </div>
              </>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                {[["FULL NAME", form.name],["EMAIL", form.email],["PHONE", form.phone || "—"],["DEPARTMENT", form.dept || "—"],["ROLE", form.role || "—"],["CITY", form.city || "—"],["ADDRESS", form.address || "—"],["STATUS","Active"]].map(([l, v]) => (
                  <div key={l} style={{ background: "#f9fafb", borderRadius: 10, padding: "11px 13px" }}>
                    <div style={S.label}>{l}</div><div style={S.val}>{v}</div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Password card */}
          <div style={{ ...S.card, padding: "20px 28px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 4 }}>Password & Security</div>
            <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 14 }}>Update your password to keep your account secure</div>
            <div style={S.row}>
              <div style={S.field}><label style={S.label}>CURRENT PASSWORD</label><input style={S.inp} type="password" placeholder="••••••••" value={pwForm.current} onChange={e => setPwForm({ ...pwForm, current: e.target.value })} /></div>
              <div style={S.field}><label style={S.label}>NEW PASSWORD</label><input style={S.inp} type="password" placeholder="••••••••" value={pwForm.newPw} onChange={e => setPwForm({ ...pwForm, newPw: e.target.value })} /></div>
            </div>
            <div style={{ ...S.field, maxWidth: "calc(50% - 8px)" }}><label style={S.label}>CONFIRM NEW PASSWORD</label><input style={S.inp} type="password" placeholder="••••••••" value={pwForm.confirm} onChange={e => setPwForm({ ...pwForm, confirm: e.target.value })} /></div>
            <div style={{ display: "flex", justifyContent: "flex-end" }}>
              <button onClick={handlePasswordChange} disabled={pwSaving} style={{ padding: "9px 20px", background: "#2563eb", color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer", opacity: pwSaving ? 0.7 : 1 }}>{pwSaving ? "Updating..." : "Update Password"}</button>
            </div>
          </div>
        </div>

        {/* RIGHT — Leave Allocation */}
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <div style={{ background: "#2563eb", borderRadius: 14, padding: "20px 22px", color: "#fff", display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{ width: 54, height: 54, background: "rgba(255,255,255,.2)", borderRadius: 13, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
              <svg style={{ width: 24, height: 24, stroke: "#fff", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>
            </div>
            <div>
              <div style={{ fontSize: 28, fontWeight: 700 }}>{totalRemaining}</div>
              <div style={{ fontSize: 13, color: "rgba(255,255,255,.8)" }}>Total Days Remaining</div>
              <div style={{ fontSize: 11, color: "rgba(255,255,255,.6)", marginTop: 2 }}>Across all leave types</div>
            </div>
          </div>

          <div style={{ ...S.card, padding: "20px 22px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 16 }}>Leave Allocation</div>
            {leaveStats.map(l => (
              <div key={l.key} style={{ marginBottom: 18 }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                    <div style={{ width: 8, height: 8, borderRadius: "50%", background: l.color }} />
                    <span style={{ fontSize: 13, fontWeight: 500, color: "#374151" }}>{l.label}</span>
                  </div>
                  <span style={{ fontSize: 12, color: "#6b7280" }}><strong style={{ color: "#111827", fontSize: 14 }}>{l.remaining}</strong> / {l.total}</span>
                </div>
                <div style={{ background: "#f3f4f6", borderRadius: 20, height: 8, overflow: "hidden" }}>
                  <div style={{ height: "100%", borderRadius: 20, background: l.color, width: `${(l.remaining / l.total) * 100}%`, transition: "width .4s" }} />
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
                  <span style={{ fontSize: 10, color: "#9ca3af" }}>Used: {l.used} days</span>
                  <span style={{ fontSize: 10, color: "#9ca3af" }}>Remaining: {l.remaining} days</span>
                </div>
              </div>
            ))}
          </div>

          <div style={{ ...S.card, padding: "20px 22px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 14 }}>Balance Breakdown</div>
            {leaveStats.map(l => (
              <div key={l.key} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 12px", borderRadius: 10, background: l.bg, marginBottom: 8 }}>
                <div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: l.color }}>{l.label}</div>
                  <div style={{ fontSize: 10, color: l.color, opacity: .8, marginTop: 1 }}>{l.total} days allocated</div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <div style={{ fontSize: 20, fontWeight: 700, color: l.color }}>{l.remaining}</div>
                  <div style={{ fontSize: 10, color: l.color, opacity: .8 }}>remaining</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Toast show={toast.show} message={toast.message} isError={toast.isError} />
    </div>
  );
}