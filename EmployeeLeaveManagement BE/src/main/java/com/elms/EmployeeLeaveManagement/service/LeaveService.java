package com.elms.EmployeeLeaveManagement.service;

import com.elms.EmployeeLeaveManagement.model.Employee;
import com.elms.EmployeeLeaveManagement.model.Leave;
import com.elms.EmployeeLeaveManagement.repository.EmployeeRepository;
import com.elms.EmployeeLeaveManagement.repository.LeaveRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;

@Service
public class LeaveService {

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private NotificationService notificationService;

    public Leave applyLeave(Long employeeId, Leave leave) {
        Employee employee = employeeRepository.findById(employeeId)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        if (employee.getStatus() != Employee.Status.VERIFIED) {
            throw new RuntimeException("Employee not verified yet");
        }
        leave.setId(null);
        leave.setAdminComment(null);
        leave.setEmployee(employee);
        leave.setStatus(Leave.LeaveStatus.PENDING);
        Leave saved = leaveRepository.save(leave);
        notificationService.notifyAdminLeaveApplied(
                employee.getName(), leave.getLeaveType().name());
        return saved;
    }

    // Admin — all leaves, newest first
    public List<Leave> getAllLeaves() {
        return leaveRepository.findAllByOrderByAppliedOnDesc();
    }

    // Admin — filter by status, newest first
    public List<Leave> getLeavesByStatus(Leave.LeaveStatus status) {
        return leaveRepository.findByStatusOrderByAppliedOnDesc(status);
    }

    // Employee — their own leaves, newest first
    public List<Leave> getLeavesByEmployee(Long employeeId) {
        return leaveRepository.findByEmployeeIdOrderByAppliedOnDesc(employeeId);
    }

    // Employee — their own leaves filtered by status, newest first
    public List<Leave> getLeavesByEmployeeAndStatus(Long employeeId, Leave.LeaveStatus status) {
        return leaveRepository.findByEmployeeIdAndStatusOrderByAppliedOnDesc(employeeId, status);
    }

    public Leave getLeaveById(Long id) {
        return leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
    }

    public Leave approveLeave(Long id, String adminComment) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
        leave.setStatus(Leave.LeaveStatus.APPROVED);
        leave.setAdminComment(adminComment);
        Leave saved = leaveRepository.save(leave);
        notificationService.notifyEmployeeLeaveApproved(
                leave.getEmployee().getId(), leave.getLeaveType().name());
        return saved;
    }

    public Leave rejectLeave(Long id, String adminComment) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
        leave.setStatus(Leave.LeaveStatus.REJECTED);
        leave.setAdminComment(adminComment);
        Leave saved = leaveRepository.save(leave);
        notificationService.notifyEmployeeLeaveRejected(
                leave.getEmployee().getId(), leave.getLeaveType().name());
        return saved;
    }

    public void cancelLeave(Long id) {
        Leave leave = leaveRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave not found"));
        if (leave.getStatus() != Leave.LeaveStatus.PENDING) {
            throw new RuntimeException("Only pending leaves can be cancelled");
        }
        leaveRepository.deleteById(id);
    }

    public Map<String, Long> getLeaveCounts(Long employeeId) {
        long pending  = leaveRepository.countByEmployeeIdAndStatus(employeeId, Leave.LeaveStatus.PENDING);
        long approved = leaveRepository.countByEmployeeIdAndStatus(employeeId, Leave.LeaveStatus.APPROVED);
        long rejected = leaveRepository.countByEmployeeIdAndStatus(employeeId, Leave.LeaveStatus.REJECTED);
        return Map.of(
                "pending",  pending,
                "approved", approved,
                "rejected", rejected,
                "total",    pending + approved + rejected
        );
    }
}
