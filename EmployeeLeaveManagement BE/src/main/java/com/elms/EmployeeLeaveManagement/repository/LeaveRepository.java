package com.elms.EmployeeLeaveManagement.repository;

import com.elms.EmployeeLeaveManagement.model.Leave;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface LeaveRepository extends JpaRepository<Leave, Long> {
    boolean existsByEmployeeIdAndFileName(Long employeeId, String fileName);

    // Newest first — used for employee leave history & status
    List<Leave> findByEmployeeIdOrderByAppliedOnDesc(Long employeeId);

    // Newest first — used for admin view all leaves
    List<Leave> findAllByOrderByAppliedOnDesc();

    // Newest first — filtered by status (admin pending view)
    List<Leave> findByStatusOrderByAppliedOnDesc(Leave.LeaveStatus status);

    // Newest first — employee leaves filtered by status
    List<Leave> findByEmployeeIdAndStatusOrderByAppliedOnDesc(Long employeeId, Leave.LeaveStatus status);

    // Keep originals as fallback (used by count queries)
    List<Leave> findByEmployeeId(Long employeeId);
    List<Leave> findByStatus(Leave.LeaveStatus status);
    List<Leave> findByEmployeeIdAndStatus(Long employeeId, Leave.LeaveStatus status);

    long countByEmployeeIdAndStatus(Long employeeId, Leave.LeaveStatus status);

    // ✅ Delete all leaves for an employee (used before deleting employee)
    void deleteByEmployeeId(Long employeeId);
}
