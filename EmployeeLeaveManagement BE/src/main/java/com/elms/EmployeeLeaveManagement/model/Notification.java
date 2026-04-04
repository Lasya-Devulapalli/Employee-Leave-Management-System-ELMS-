package com.elms.EmployeeLeaveManagement.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "notifications")
public class Notification {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Long userId;

    @Enumerated(EnumType.STRING)
    private UserRole userRole;

    @Column(nullable = false)
    private String message;

    @Enumerated(EnumType.STRING)
    private NotificationType type;

    private boolean isRead = false;

    private LocalDateTime createdAt = LocalDateTime.now();

    public enum UserRole {
        ADMIN, EMPLOYEE
    }

    public enum NotificationType {
        EMPLOYEE_REGISTERED,
        LEAVE_APPLIED,
        LEAVE_APPROVED,
        LEAVE_REJECTED,
        EMPLOYEE_VERIFIED,
        EMPLOYEE_DECLINED
    }
}