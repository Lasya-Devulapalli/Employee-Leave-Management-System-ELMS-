package com.elms.EmployeeLeaveManagement.controller;

import com.elms.EmployeeLeaveManagement.model.Notification;
import com.elms.EmployeeLeaveManagement.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@CrossOrigin(origins = "http://localhost:3000")
public class NotificationController {

    @Autowired
    private NotificationService notificationService;

    /* ── Admin notifications ── */

    // GET /api/notifications/admin
    @GetMapping("/admin")
    public List<Notification> getAdminNotifications() {
        return notificationService.getAdminNotifications();
    }

    // GET /api/notifications/admin/unread
    @GetMapping("/admin/unread")
    public Map<String, Long> getAdminUnread() {
        return notificationService.getAdminUnreadCount();
    }

    // DELETE /api/notifications/admin/clear
    @DeleteMapping("/admin/clear")
    public ResponseEntity<?> clearAdmin() {
        notificationService.clearAdminNotifications();
        return ResponseEntity.ok(Map.of("message", "Admin notifications cleared"));
    }

    /* ── Employee notifications ── */

    // GET /api/notifications/employee/{empId}
    @GetMapping("/employee/{empId}")
    public List<Notification> getEmployeeNotifications(@PathVariable Long empId) {
        return notificationService.getEmployeeNotifications(empId);
    }

    // GET /api/notifications/employee/{empId}/unread
    @GetMapping("/employee/{empId}/unread")
    public Map<String, Long> getEmployeeUnread(@PathVariable Long empId) {
        return notificationService.getEmployeeUnreadCount(empId);
    }

    // DELETE /api/notifications/employee/{empId}/clear
    @DeleteMapping("/employee/{empId}/clear")
    public ResponseEntity<?> clearEmployee(@PathVariable Long empId) {
        notificationService.clearEmployeeNotifications(empId);
        return ResponseEntity.ok(Map.of("message", "Notifications cleared"));
    }

    /* ── Shared ── */

    // PUT /api/notifications/{id}/read
    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(notificationService.markAsRead(id));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}