package com.elms.EmployeeLeaveManagement.repository;

import com.elms.EmployeeLeaveManagement.model.Notification;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface NotificationRepository extends JpaRepository<Notification, Long> {

    List<Notification> findByUserIdAndUserRoleOrderByCreatedAtDesc(
            Long userId, Notification.UserRole userRole);

    List<Notification> findByUserRoleOrderByCreatedAtDesc(
            Notification.UserRole userRole);

    long countByUserIdAndUserRoleAndIsRead(
            Long userId, Notification.UserRole userRole, boolean isRead);

    long countByUserRoleAndIsRead(
            Notification.UserRole userRole, boolean isRead);

    void deleteByUserIdAndUserRole(
            Long userId, Notification.UserRole userRole);

    void deleteByUserRole(Notification.UserRole userRole);

    // ✅ Delete all notifications for an employee (used before deleting employee)
    void deleteByUserId(Long userId);
}