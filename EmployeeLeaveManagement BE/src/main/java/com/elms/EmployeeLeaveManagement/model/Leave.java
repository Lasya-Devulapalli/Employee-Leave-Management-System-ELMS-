package com.elms.EmployeeLeaveManagement.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "leaves")
public class Leave {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne
    @JoinColumn(name = "employee_id", nullable = false)
    private Employee employee;

    @Enumerated(EnumType.STRING)
    private LeaveType leaveType;

    private LocalDate fromDate;
    private LocalDate toDate;
    private Integer days;
    private String reason;
    private String fileName;

    @Enumerated(EnumType.STRING)
    private LeaveStatus status = LeaveStatus.PENDING;

    private String adminComment;

    private LocalDateTime appliedOn = LocalDateTime.now();

    public enum LeaveType {
        CL, SL, EL, STL, LWP
    }

    public enum LeaveStatus {
        PENDING, APPROVED, REJECTED
    }
}