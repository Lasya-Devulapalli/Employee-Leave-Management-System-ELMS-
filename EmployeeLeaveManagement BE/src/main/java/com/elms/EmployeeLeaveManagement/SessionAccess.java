package com.elms.EmployeeLeaveManagement;

import com.elms.EmployeeLeaveManagement.model.Employee;
import com.elms.EmployeeLeaveManagement.model.Notification;
import com.elms.EmployeeLeaveManagement.repository.*;
import jakarta.servlet.http.*;
import java.util.Map;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Profile;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.*;
import org.springframework.web.servlet.config.annotation.*;

@Configuration
@Profile("prod")
@RequiredArgsConstructor
public class SessionAccess implements WebMvcConfigurer, HandlerInterceptor {
    private final EmployeeRepository employees;
    private final LeaveRepository leaves;
    private final NotificationRepository notifications;
    private final com.fasterxml.jackson.databind.ObjectMapper json;

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(this).addPathPatterns("/api/**");
    }

    @Override
    @SuppressWarnings("unchecked")
    public boolean preHandle(HttpServletRequest req, HttpServletResponse res, Object handler) throws java.io.IOException {
        res.setHeader("Cache-Control", "no-store");
        res.setHeader("X-Content-Type-Options", "nosniff");
        String route = req.getMethod() + " " + req.getAttribute(HandlerMapping.BEST_MATCHING_PATTERN_ATTRIBUTE);
        if (route.equals("POST /api/admin/login") || route.equals("POST /api/employees/login")
                || route.equals("POST /api/employees/register") || route.equals("POST /api/logout")) return true;
        HttpSession session = req.getSession(false);
        if (session != null && Boolean.TRUE.equals(session.getAttribute("admin"))) return true;
        Map<String,String> vars = (Map<String,String>) req.getAttribute(HandlerMapping.URI_TEMPLATE_VARIABLES_ATTRIBUTE);
        if (session != null && Boolean.TRUE.equals(session.getAttribute("demoAdmin"))) {
            return demoAccess(route, vars, res);
        }
        Long id = session == null ? null : (Long) session.getAttribute("employee");
        if (id == null || !employees.findById(id).map(e -> e.getStatus() == Employee.Status.VERIFIED).orElse(false)) {
            res.setStatus(401);
            return false;
        }
        if (route.startsWith("PUT /api/employees/") && employees.findById(id)
                .map(e -> DemoAccounts.EMPLOYEE.equalsIgnoreCase(e.getEmail())).orElse(false)) {
            res.setStatus(403);
            return false;
        }
        boolean allowed = switch (route) {
            case "GET /api/departments", "GET /api/leave-types", "POST /api/files/upload" -> true;
            case "GET /api/employees/{id}", "PUT /api/employees/{id}",
                 "PUT /api/employees/{id}/change-password" -> id.toString().equals(vars.get("id"));
            case "POST /api/leaves/apply/{employeeId}", "GET /api/leaves/employee/{employeeId}",
                 "GET /api/leaves/employee/{employeeId}/counts" -> id.toString().equals(vars.get("employeeId"));
            case "GET /api/notifications/employee/{empId}", "GET /api/notifications/employee/{empId}/unread",
                 "DELETE /api/notifications/employee/{empId}/clear" -> id.toString().equals(vars.get("empId"));
            case "GET /api/leaves/{id}", "DELETE /api/leaves/{id}/cancel" ->
                leaves.findById(Long.valueOf(vars.get("id"))).map(l -> id.equals(l.getEmployee().getId())).orElse(false);
            case "PUT /api/notifications/{id}/read" ->
                notifications.findById(Long.valueOf(vars.get("id"))).map(n ->
                    n.getUserRole() == Notification.UserRole.EMPLOYEE && id.equals(n.getUserId())).orElse(false);
            case "GET /api/files/{fileName:.+}" -> leaves.existsByEmployeeIdAndFileName(id, vars.get("fileName"));
            default -> false;
        };
        if (!allowed) res.setStatus(403);
        return allowed;
    }

    // The shared admin can review only the public demo employee's requests.
    private boolean demoAccess(String route, Map<String,String> vars, HttpServletResponse res)
            throws java.io.IOException {
        var employee = employees.findByEmail(DemoAccounts.EMPLOYEE);
        if (employee.isEmpty()) {
            res.setStatus(403);
            return false;
        }
        Long id = employee.get().getId();
        Object data;
        switch (route) {
            case "GET /api/employees" -> data = java.util.List.of(employee.get());
            case "GET /api/leaves" -> data = leaves.findByEmployeeIdOrderByAppliedOnDesc(id);
            case "GET /api/leaves/pending" -> data = leaves.findByEmployeeIdAndStatus(id,
                    com.elms.EmployeeLeaveManagement.model.Leave.LeaveStatus.PENDING);
            case "GET /api/notifications/admin", "GET /api/employees/pending" -> data = java.util.List.of();
            case "GET /api/notifications/admin/unread" -> data = Map.of("unread", 0);
            case "GET /api/departments", "GET /api/leave-types" -> { return true; }
            case "PUT /api/leaves/{id}/approve", "PUT /api/leaves/{id}/reject", "GET /api/leaves/{id}" -> {
                if (leaves.findById(Long.valueOf(vars.get("id")))
                        .map(l -> id.equals(l.getEmployee().getId())).orElse(false)) return true;
                res.setStatus(403);
                return false;
            }
            case "GET /api/files/{fileName:.+}" -> {
                if (leaves.existsByEmployeeIdAndFileName(id, vars.get("fileName"))) return true;
                res.setStatus(403);
                return false;
            }
            default -> {
                res.setStatus(403);
                return false;
            }
        }
        res.setContentType("application/json");
        json.writeValue(res.getOutputStream(), data);
        return false;
    }
}
