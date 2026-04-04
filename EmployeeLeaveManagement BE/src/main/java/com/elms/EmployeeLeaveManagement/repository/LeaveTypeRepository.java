package com.elms.EmployeeLeaveManagement.repository;

import com.elms.EmployeeLeaveManagement.model.LeaveType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface LeaveTypeRepository extends JpaRepository<LeaveType, Long> {
    boolean existsByNameIgnoreCase(String name);
    boolean existsByAbbrIgnoreCase(String abbr);
}