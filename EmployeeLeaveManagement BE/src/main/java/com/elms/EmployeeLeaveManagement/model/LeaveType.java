package com.elms.EmployeeLeaveManagement.model;

import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDateTime;

@Entity
@Data
@Table(name = "leave_types")
public class LeaveType {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name; // e.g. "Casual Leave"

    @Column(nullable = false, unique = true)
    private String abbr; // e.g. "CL"

    @Column(nullable = false)
    private Integer maxDays;

    @Column(nullable = false)
    private Boolean carryForward = false;

    private LocalDateTime createdAt = LocalDateTime.now();
}