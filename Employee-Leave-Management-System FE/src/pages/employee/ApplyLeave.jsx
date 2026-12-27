import useLiveData from "../../useLiveData";
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { applyLeave } from "../../api/leaveApi";
import { uploadFile } from "../../api/fileApi";
import { API_BASE_URL } from "../../api/config";


const LEAVE_CONFIG = [
  { label: "Casual Leave (CL)",      value: "CL",  maxDays: 10  },
  { label: "Sick Leave (SL)",         value: "SL",  maxDays: 10  },
  { label: "Earned Leave (EL)",       value: "EL",  maxDays: 15  },
  { label: "Study Leave (STL)",       value: "STL", maxDays: 30  },
  { label: "Leave Without Pay (LWP)", value: "LWP", maxDays: 999 },
];

const HOLIDAYS = ["2025-10-22","2025-10-23","2025-11-01"];

function calcWorkingDays(from, to) {
  if (!from || !to) return 0;
  let count = 0;
  let cur = new Date(from);
  const end = new Date(to);
  while (cur <= end) {
    const day = cur.getDay();
    const dateStr = cur.toISOString().split("T")[0];
    if (day !== 0 && day !== 6 && !HOLIDAYS.includes(dateStr)) count++;
    cur.setDate(cur.getDate() + 1);
  }
  return count;
}

function Toast({ show, message, type }) {
  return (
    <div style={{ position: "fixed", bottom: 20, right: 20, background: "#111827", color: "#fff", fontSize: 12, fontWeight: 500, padding: "10px 16px", borderRadius: 10, zIndex: 300, display: "flex", alignItems: "center", gap: 8, opacity: show ? 1 : 0, transform: show ? "translateY(0)" : "translateY(6px)", transition: "all .3s", pointerEvents: "none" }}>
      <svg style={{ width: 13, height: 13, strokeWidth: 2.5, fill: "none", strokeLinecap: "round", stroke: type === "ok" ? "#4ade80" : "#f87171" }} viewBox="0 0 24 24">
        {type === "ok" ? <polyline points="20 6 9 17 4 12"/> : <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>}
      </svg>
      {message}
    </div>
  );
}

export default function ApplyLeave() {
  const navigate  = useNavigate();
  const { user }  = useAuth();
  const employeeId = user?.id;

  const [leaveType,  setLeaveType ] = useState("");
  const [fromDate,   setFromDate  ] = useState("");
  const [toDate,     setToDate    ] = useState("");
  const [reason,     setReason    ] = useState("");
  const [file,       setFile      ] = useState(null);
  const [errors,     setErrors    ] = useState({});
  const [submitted,  setSubmitted ] = useState(false);
  const [uploading,  setUploading ] = useState(false);
  const [toast,      setToast     ] = useState({ show: false, message: "", type: "ok" });

  // Real leave balance fetched from backend
  const [leaveUsed,  setLeaveUsed ] = useState({});
  const [loadingBal, setLoadingBal] = useState(true);

  const days        = calcWorkingDays(fromDate, toDate);
  const fileRequired = days > 2;
  const today       = new Date().toISOString().split("T")[0];

  // Fetch employee's approved leaves to compute real balance
  useLiveData(() => {
    if (!employeeId) return;
    return fetch(`${API_BASE_URL}/leaves/employee/${employeeId}`)
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(data => {
        const used = {};
        data.filter(l => (l.status || "").toUpperCase() === "APPROVED").forEach(l => {
          const key = (l.leaveType || "").toUpperCase();
          used[key] = (used[key] || 0) + (l.days || 0);
        });
        setLeaveUsed(used);
        setLoadingBal(false);
      })
      .catch(() => setLoadingBal(false));
  }, employeeId);

  // Build leave types with real remaining balance
  const leaveTypes = LEAVE_CONFIG.map(l => ({
    ...l,
    used:      leaveUsed[l.value] || 0,
    balance:   l.value === "LWP" ? 999 : Math.max(0, l.maxDays - (leaveUsed[l.value] || 0)),
  }));

  const selectedType = leaveTypes.find(l => l.value === leaveType);

  const showToast = (message, type = "ok") => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast(t => ({ ...t, show: false })), 3500);
  };

  useEffect(() => {
    if (fromDate && toDate && toDate < fromDate) setToDate("");
  }, [fromDate]);

  // Clear overlap error when dates change
  useEffect(() => {
    setErrors(ev => ({ ...ev, overlap: null }));
  }, [fromDate, toDate]);

  const validate = () => {
    const e = {};
    if (!leaveType)      e.leaveType = "Please select a leave type";
    if (!fromDate)       e.fromDate  = "Please select a start date";
    if (!toDate)         e.toDate    = "Please select an end date";
    if (!reason.trim())  e.reason    = "Please provide a reason";
    if (days === 0)      e.days      = "Selected dates have no working days";
    if (selectedType && leaveType !== "LWP" && days > selectedType.balance)
      e.balance = `Insufficient balance. You have ${selectedType.balance} days left for ${selectedType.label}`;
    if (fileRequired && !file) e.file = "Document is required for leaves longer than 2 days";
    return e;
  };

  const handleSubmit = async () => {
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    if (!employeeId) { showToast("Session expired. Please login again.", "err"); return; }

    setUploading(true);
    try {
      // Step 1: Upload file if present
      let uploadedFileName = null;
      if (file) {
        try {
          const uploadRes = await uploadFile(file);
          uploadedFileName = uploadRes.data.fileName;
        } catch (uploadErr) {
          showToast("File upload failed. Please try again.", "err");
          setUploading(false);
          return;
        }
      }

      // Step 2: Submit leave with real fileName from server
      await applyLeave(employeeId, {
        leaveType,
        fromDate,
        toDate,
        days,
        reason,
        fileName: uploadedFileName,
      });

      setSubmitted(true);
      showToast("Leave request submitted successfully!");
      setTimeout(() => navigate("/employee/leave-status"), 2000);
    } catch (err) {
      const msg = err.response?.data?.error || err.response?.data?.message || "Failed to submit. Try again.";

      // ✅ If it's an overlap error, show it as an inline banner too
      if (msg.toLowerCase().includes("already have") || msg.toLowerCase().includes("overlap")) {
        setErrors(ev => ({ ...ev, overlap: msg }));
      }

      showToast(msg, "err");
    } finally {
      setUploading(false);
    }
  };

  const handleReset = () => {
    setLeaveType(""); setFromDate(""); setToDate("");
    setReason(""); setFile(null); setErrors({});
  };

  const S = {
    page:   { background: "#f5f6fa", minHeight: "100vh", padding: 24, fontFamily: "-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif" },
    card:   { background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, boxShadow: "0 1px 3px rgba(0,0,0,.04)" },
    label:  { display: "block", fontSize: 12, fontWeight: 500, color: "#374151", marginBottom: 6 },
    inp:    { width: "100%", padding: "10px 12px", border: "1.5px solid #e5e7eb", borderRadius: 9, fontSize: 13, color: "#111827", outline: "none", fontFamily: "inherit", boxSizing: "border-box" },
    inpErr: { borderColor: "#fca5a5" },
    sel:    { width: "100%", padding: "10px 12px", border: "1.5px solid #e5e7eb", borderRadius: 9, fontSize: 13, color: "#111827", outline: "none", background: "#fff", cursor: "pointer", boxSizing: "border-box" },
    selErr: { borderColor: "#fca5a5" },
    errMsg: { fontSize: 11, color: "#dc2626", marginTop: 5, display: "flex", alignItems: "center", gap: 4 },
    row:    { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },
    field:  { marginBottom: 18 },
  };

  const ErrMsg = ({ msg }) => msg ? (
    <div style={S.errMsg}>
      <svg style={{ width: 11, height: 11, stroke: "#dc2626", fill: "none", strokeWidth: 2, strokeLinecap: "round", flexShrink: 0 }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
      {msg}
    </div>
  ) : null;

  return (
    <div style={S.page}>
      <div style={{ marginBottom: 22 }}>
        <h1 style={{ fontSize: 18, fontWeight: 600, color: "#111827" }}>Apply for Leave</h1>
        <p style={{ fontSize: 12, color: "#9ca3af", marginTop: 3 }}>Fill in the details below to submit your leave request</p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 18, alignItems: "start" }}>

        {/* MAIN FORM */}
        <div style={{ ...S.card, padding: "24px 28px" }}>

          {submitted && (
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "center", gap: 10 }}>
              <svg style={{ width: 18, height: 18, stroke: "#16a34a", fill: "none", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round", flexShrink: 0 }} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#15803d" }}>Leave request submitted!</div>
                <div style={{ fontSize: 12, color: "#16a34a", marginTop: 1 }}>Redirecting to Leave Status...</div>
              </div>
            </div>
          )}

          {/* ✅ Overlap error banner */}
          {errors.overlap && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 10, padding: "12px 16px", marginBottom: 20, display: "flex", alignItems: "flex-start", gap: 10 }}>
              <svg style={{ width: 16, height: 16, stroke: "#dc2626", fill: "none", strokeWidth: 2, strokeLinecap: "round", flexShrink: 0, marginTop: 1 }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#b91c1c" }}>Date Conflict Detected</div>
                <div style={{ fontSize: 12, color: "#dc2626", marginTop: 2 }}>{errors.overlap}</div>
              </div>
            </div>
          )}

          {/* Leave Type */}
          <div style={S.field}>
            <label style={S.label}>Leave Type <span style={{ color: "#dc2626" }}>*</span></label>
            <select style={{ ...S.sel, ...(errors.leaveType ? S.selErr : {}) }}
              value={leaveType}
              onChange={e => { setLeaveType(e.target.value); setErrors(ev => ({ ...ev, leaveType: null, balance: null })); }}>
              <option value="">Select leave type</option>
              {leaveTypes.map(l => (
                <option key={l.value} value={l.value} disabled={l.value !== "LWP" && l.balance === 0}>
                  {l.label}{l.value !== "LWP" ? ` (${loadingBal ? "..." : l.balance} days left)` : ""}
                  {l.value !== "LWP" && l.balance === 0 ? " — No balance" : ""}
                </option>
              ))}
            </select>
            <ErrMsg msg={errors.leaveType} />
          </div>

          {/* Balance bar */}
          {selectedType && leaveType !== "LWP" && (
            <div style={{ background: "#f8faff", border: "1px solid #e0eaff", borderRadius: 9, padding: "10px 14px", marginBottom: 18, display: "flex", alignItems: "center", gap: 10 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 4 }}>Available balance for {selectedType.label}</div>
                <div style={{ background: "#e5e7eb", borderRadius: 20, height: 6, overflow: "hidden" }}>
                  <div style={{ height: "100%", background: selectedType.balance === 0 ? "#dc2626" : "#2563eb", borderRadius: 20, width: `${(selectedType.balance / selectedType.maxDays) * 100}%` }} />
                </div>
              </div>
              <div style={{ textAlign: "right", flexShrink: 0 }}>
                <div style={{ fontSize: 18, fontWeight: 700, color: selectedType.balance === 0 ? "#dc2626" : "#2563eb" }}>{selectedType.balance}</div>
                <div style={{ fontSize: 10, color: "#9ca3af" }}>/ {selectedType.maxDays} days</div>
              </div>
            </div>
          )}

          {/* Dates */}
          <div style={S.row}>
            <div style={S.field}>
              <label style={S.label}>From Date <span style={{ color: "#dc2626" }}>*</span></label>
              <input style={{ ...S.inp, ...(errors.fromDate ? S.inpErr : {}) }}
                type="date" value={fromDate} min={today}
                onChange={e => { setFromDate(e.target.value); setErrors(ev => ({ ...ev, fromDate: null, days: null, balance: null })); }} />
              <ErrMsg msg={errors.fromDate} />
            </div>
            <div style={S.field}>
              <label style={S.label}>To Date <span style={{ color: "#dc2626" }}>*</span></label>
              <input style={{ ...S.inp, ...(errors.toDate ? S.inpErr : {}) }}
                type="date" value={toDate} min={fromDate || today}
                onChange={e => { setToDate(e.target.value); setErrors(ev => ({ ...ev, toDate: null, days: null, balance: null })); }} />
              <ErrMsg msg={errors.toDate} />
            </div>
          </div>

          {/* Days indicator */}
          {fromDate && toDate && toDate >= fromDate && (
            <div style={{ marginBottom: 18, padding: "10px 14px", borderRadius: 9, background: days === 0 ? "#fef2f2" : fileRequired ? "#fef9c3" : "#f0fdf4", border: `1px solid ${days === 0 ? "#fecaca" : fileRequired ? "#fde047" : "#bbf7d0"}`, display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>{days === 0 ? "⚠️" : fileRequired ? "📎" : "✅"}</span>
              <div>
                <div style={{ fontSize: 13, fontWeight: 600, color: days === 0 ? "#dc2626" : fileRequired ? "#854d0e" : "#166534" }}>
                  {days === 0 ? "No working days in selected range" : `${days} working day${days > 1 ? "s" : ""} selected`}
                </div>
                {fileRequired && days > 0 && <div style={{ fontSize: 11, color: "#854d0e", marginTop: 2 }}>📎 Document upload is required for leaves over 2 days</div>}
              </div>
            </div>
          )}

          <ErrMsg msg={errors.days} />
          {errors.days && <div style={{ marginBottom: 14 }} />}

          {errors.balance && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", borderRadius: 9, padding: "10px 14px", marginBottom: 18, fontSize: 12, color: "#b91c1c", display: "flex", alignItems: "center", gap: 8 }}>
              <svg style={{ width: 14, height: 14, stroke: "currentColor", fill: "none", strokeWidth: 2, strokeLinecap: "round", flexShrink: 0 }} viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
              {errors.balance}
            </div>
          )}

          {/* Reason */}
          <div style={S.field}>
            <label style={S.label}>Reason for Leave <span style={{ color: "#dc2626" }}>*</span></label>
            <textarea value={reason} onChange={e => { setReason(e.target.value); setErrors(ev => ({ ...ev, reason: null })); }}
              placeholder="Please describe the reason for your leave request..."
              rows={4}
              style={{ ...S.inp, resize: "vertical", lineHeight: 1.6, ...(errors.reason ? S.inpErr : {}) }} />
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 4 }}>
              <ErrMsg msg={errors.reason} />
              <span style={{ fontSize: 10, color: "#9ca3af", marginLeft: "auto" }}>{reason.length}/500</span>
            </div>
          </div>

          {/* File Upload */}
          <div style={S.field}>
            <label style={S.label}>
              Supporting Document
              {fileRequired
                ? <span style={{ color: "#dc2626" }}> * (required for {days}+ days)</span>
                : <span style={{ color: "#9ca3af" }}> (optional)</span>}
            </label>
            <div onClick={() => document.getElementById("file-inp").click()}
              style={{ border: `2px dashed ${errors.file ? "#fca5a5" : file ? "#2563eb" : "#e5e7eb"}`, borderRadius: 10, padding: "20px", textAlign: "center", cursor: "pointer", background: file ? "#f0f9ff" : "#fafafa" }}>
              {file ? (
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10 }}>
                  <svg style={{ width: 20, height: 20, stroke: "#2563eb", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
                  <div style={{ textAlign: "left" }}>
                    <div style={{ fontSize: 13, fontWeight: 500, color: "#2563eb" }}>{file.name}</div>
                    <div style={{ fontSize: 11, color: "#9ca3af" }}>{(file.size / 1024).toFixed(1)} KB</div>
                  </div>
                  <button onClick={e => { e.stopPropagation(); setFile(null); setErrors(ev => ({ ...ev, file: null })); }}
                    style={{ marginLeft: 8, background: "#fee2e2", border: "none", borderRadius: 6, width: 24, height: 24, cursor: "pointer", color: "#dc2626", fontSize: 14 }}>✕</button>
                </div>
              ) : (
                <>
                  <svg style={{ width: 28, height: 28, stroke: "#9ca3af", fill: "none", strokeWidth: 1.5, strokeLinecap: "round", strokeLinejoin: "round", margin: "0 auto 8px" }} viewBox="0 0 24 24">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>
                  </svg>
                  <div style={{ fontSize: 13, color: "#374151", fontWeight: 500 }}>Click to upload document</div>
                  <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 4 }}>PDF, JPG, PNG up to 5MB</div>
                </>
              )}
            </div>
            <input id="file-inp" type="file" accept=".pdf,.jpg,.jpeg,.png" style={{ display: "none" }}
              onChange={e => { if (e.target.files[0]) { setFile(e.target.files[0]); setErrors(ev => ({ ...ev, file: null })); } }} />
            <ErrMsg msg={errors.file} />
          </div>

          <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 8 }}>
            <button onClick={handleReset}
              style={{ padding: "10px 22px", background: "#f3f4f6", color: "#374151", border: "1px solid #e5e7eb", borderRadius: 9, fontSize: 13, fontWeight: 500, cursor: "pointer" }}>
              Reset
            </button>
            <button onClick={handleSubmit} disabled={submitted || uploading}
              style={{ padding: "10px 22px", background: submitted || uploading ? "#9ca3af" : "#2563eb", color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: submitted || uploading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", gap: 8 }}>
              <svg style={{ width: 14, height: 14, stroke: "#fff", fill: "none", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
              {uploading ? "Uploading..." : submitted ? "Submitted!" : "Submit Request"}
            </button>
          </div>
        </div>

        {/* RIGHT SIDEBAR */}
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>

          {/* Real-time balance card */}
          <div style={{ ...S.card, padding: "18px 20px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 14 }}>Your Leave Balance</div>
            {loadingBal ? (
              <div style={{ textAlign: "center", color: "#9ca3af", fontSize: 12, padding: 12 }}>Loading balance...</div>
            ) : (
              leaveTypes.filter(l => l.value !== "LWP").map(l => (
                <div key={l.value} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 11, paddingBottom: 11, borderBottom: "1px solid #f3f4f6" }}>
                  <div>
                    <div style={{ fontSize: 12, fontWeight: 500, color: "#374151" }}>{l.label.split(" (")[0]}</div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 1 }}>{l.maxDays} days total</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: l.balance === 0 ? "#dc2626" : "#2563eb" }}>{l.balance}</div>
                    <div style={{ fontSize: 10, color: "#9ca3af" }}>remaining</div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Leave Rules */}
          <div style={{ ...S.card, padding: "18px 20px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 12 }}>Leave Rules</div>
            {[
              { icon: "📎", text: "Document required for leaves over 2 working days" },
              { icon: "📅", text: "Weekends and public holidays are excluded" },
              { icon: "⏳", text: "Submit at least 1 day before the leave date" },
              { icon: "💰", text: "Leave Without Pay (LWP) has no balance limit" },
              { icon: "✅", text: "Leave is effective only after admin approval" },
            ].map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 10, marginBottom: 10 }}>
                <span style={{ fontSize: 14, flexShrink: 0 }}>{r.icon}</span>
                <span style={{ fontSize: 12, color: "#6b7280", lineHeight: 1.5 }}>{r.text}</span>
              </div>
            ))}
          </div>

          {/* Quick Links */}
          <div style={{ ...S.card, padding: "18px 20px" }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", marginBottom: 12 }}>Quick Links</div>
            {[
              { label: "View Leave Status",  path: "/employee/leave-status"  },
              { label: "View Leave History", path: "/employee/leave-history" },
              { label: "Back to Dashboard",  path: "/employee/dashboard"     },
            ].map(l => (
              <div key={l.path} onClick={() => navigate(l.path)}
                style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid #f3f4f6", cursor: "pointer" }}>
                <span style={{ fontSize: 13, color: "#374151" }}>{l.label}</span>
                <svg style={{ width: 14, height: 14, stroke: "#9ca3af", fill: "none", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" }} viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Toast show={toast.show} message={toast.message} type={toast.type} />
    </div>
  );
}