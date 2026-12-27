const accounts = {
  admin: ["demo.admin@elms.example", "AdminDemo@26"],
  employee: ["demo.employee@elms.example", "EmployeeDemo@26"],
};

export default function DemoCredentials({ role, onFill }) {
  const [email, password] = accounts[role];
  return (
    <section style={{ marginTop: 16, background: "#f5f8ff", border: "1px solid #dbe5ff", borderRadius: 12, padding: 14 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8 }}>
        <strong style={{ fontSize: 13, color: "#1e3a8a" }}>Demo credentials</strong>
        <button type="button" onClick={() => onFill(email, password)}
          style={{ color: "#1d4ed8", background: "white", border: "1px solid #bfdbfe", borderRadius: 7, cursor: "pointer", padding: "6px 10px", fontSize: 12, fontWeight: 600 }}>
          Fill in
        </button>
      </div>
      <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "6px 16px", margin: "10px 0", fontSize: 13, color: "#475569" }}>
        <dt>Email</dt><dd style={{ margin: 0, color: "#172554", overflowWrap: "anywhere" }}>{email}</dd>
        <dt>Password</dt><dd style={{ margin: 0, color: "#172554" }}>{password}</dd>
      </dl>
      <p style={{ margin: 0, color: "#475569", fontSize: 12 }}>
        {role === "admin" ? "Review the demo employee’s leave requests." : "Shared account. Use sample data only."}
      </p>
    </section>
  );
}
