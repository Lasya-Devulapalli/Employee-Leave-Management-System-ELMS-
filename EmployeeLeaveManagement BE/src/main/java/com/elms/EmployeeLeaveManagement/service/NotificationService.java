package com.elms.EmployeeLeaveManagement.service;

import com.elms.EmployeeLeaveManagement.model.Notification;
import com.elms.EmployeeLeaveManagement.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Map;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    /* ── Create a notification ── */
    public Notification create(Long userId, Notification.UserRole role,
                               String message, Notification.NotificationType type) {
        Notification n = new Notification();
        n.setUserId(userId);
        n.setUserRole(role);
        n.setMessage(message);
        n.setType(type);
        n.setRead(false);
        return notificationRepository.save(n);
    }

    /* ── Helpers for common events ── */

    public void notifyAdminEmployeeRegistered(String empName) {
        create(0L, Notification.UserRole.ADMIN,
                empName + " has submitted a registration request.",
                Notification.NotificationType.EMPLOYEE_REGISTERED);
    }

    public void notifyAdminLeaveApplied(String empName, String leaveType) {
        create(0L, Notification.UserRole.ADMIN,
                empName + " applied for " + leaveType + ".",
                Notification.NotificationType.LEAVE_APPLIED);
    }

    public void notifyEmployeeLeaveApproved(Long empId, String leaveType) {
        create(empId, Notification.UserRole.EMPLOYEE,
                "Your " + leaveType + " leave request has been approved.",
                Notification.NotificationType.LEAVE_APPROVED);
    }

    public void notifyEmployeeLeaveRejected(Long empId, String leaveType) {
        create(empId, Notification.UserRole.EMPLOYEE,
                "Your " + leaveType + " leave request has been rejected.",
                Notification.NotificationType.LEAVE_REJECTED);
    }

    public void notifyEmployeeVerified(Long empId) {
        create(empId, Notification.UserRole.EMPLOYEE,
                "Your account has been verified. You can now login.",
                Notification.NotificationType.EMPLOYEE_VERIFIED);
    }

    public void notifyEmployeeDeclined(Long empId) {
        create(empId, Notification.UserRole.EMPLOYEE,
                "Your registration request has been declined by admin.",
                Notification.NotificationType.EMPLOYEE_DECLINED);
    }

    /* ── Get notifications ── */

    public List<Notification> getAdminNotifications() {
        return notificationRepository
                .findByUserRoleOrderByCreatedAtDesc(Notification.UserRole.ADMIN);
    }

    public List<Notification> getEmployeeNotifications(Long empId) {
        return notificationRepository
                .findByUserIdAndUserRoleOrderByCreatedAtDesc(empId, Notification.UserRole.EMPLOYEE);
    }

    /* ── Unread counts ── */

    public Map<String, Long> getAdminUnreadCount() {
        long count = notificationRepository
                .countByUserRoleAndIsRead(Notification.UserRole.ADMIN, false);
        return Map.of("unread", count);
    }

    public Map<String, Long> getEmployeeUnreadCount(Long empId) {
        long count = notificationRepository
                .countByUserIdAndUserRoleAndIsRead(empId, Notification.UserRole.EMPLOYEE, false);
        return Map.of("unread", count);
    }

    /* ── Mark as read ── */

    public Notification markAsRead(Long id) {
        Notification n = notificationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Notification not found"));
        n.setRead(true);
        return notificationRepository.save(n);
    }

    /* ── Clear all ── */

    @Transactional
    public void clearAdminNotifications() {
        notificationRepository.deleteByUserRole(Notification.UserRole.ADMIN);
    }

    @Transactional
    public void clearEmployeeNotifications(Long empId) {
        notificationRepository.deleteByUserIdAndUserRole(empId, Notification.UserRole.EMPLOYEE);
    }
}