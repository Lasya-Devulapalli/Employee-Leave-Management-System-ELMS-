import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./routes/ProtectedRoute";

import AdminLayout       from "./layouts/AdminLayout";
import EmployeeLayout    from "./layouts/EmployeeLayout";
import LandingPage       from "./pages/LandingPage";

// ── Admin pages ──
import AdminLogin        from "./pages/admin/AdminLogin";
import AdminDashboard    from "./pages/admin/AdminDashboard";
import Departments       from "./pages/admin/Departments";
import LeaveTypes        from "./pages/admin/LeaveTypes";
import Employees         from "./pages/admin/Employees";
import ViewLeaves        from "./pages/admin/ViewLeaves";
import Analytics         from "./pages/admin/Analytics";
import LeaveCalendar     from "./pages/admin/LeaveCalendar";

// ── Employee pages ──
import EmployeeLogin     from "./pages/employee/EmployeeLogin";
import EmployeeDashboard from "./pages/employee/EmployeeDashboard";
import ApplyLeave        from "./pages/employee/ApplyLeave";
import LeaveStatus       from "./pages/employee/LeaveStatus";
import LeaveHistory      from "./pages/employee/LeaveHistory";
import EmployeeProfile   from "./pages/employee/EmployeeProfile";

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>

          {/* Landing */}
          <Route path="/" element={<LandingPage />} />

          {/* ── Admin public ── */}
          <Route path="/admin/login" element={<AdminLogin />} />

          {/* ── Admin protected ── */}
          <Route path="/admin" element={
            <ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"      element={<AdminDashboard />} />
            <Route path="departments"    element={<Departments />} />
            <Route path="leave-types"    element={<LeaveTypes />} />
            <Route path="employees"      element={<Employees />} />
            <Route path="view-leaves"    element={<ViewLeaves />} />
            <Route path="analytics"      element={<Analytics />} />
            <Route path="leave-calendar" element={<LeaveCalendar />} />
          </Route>

          {/* ── Employee public ── */}
          <Route path="/employee/login" element={<EmployeeLogin />} />

          {/* ── Employee protected ── */}
          <Route path="/employee" element={
            <ProtectedRoute role="employee"><EmployeeLayout /></ProtectedRoute>
          }>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard"     element={<EmployeeDashboard />} />
            <Route path="apply-leave"   element={<ApplyLeave />} />
            <Route path="leave-status"  element={<LeaveStatus />} />
            <Route path="leave-history" element={<LeaveHistory />} />
            <Route path="profile"       element={<EmployeeProfile />} />
          </Route>

          {/* 404 */}
          <Route path="*" element={<Navigate to="/" replace />} />

        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}