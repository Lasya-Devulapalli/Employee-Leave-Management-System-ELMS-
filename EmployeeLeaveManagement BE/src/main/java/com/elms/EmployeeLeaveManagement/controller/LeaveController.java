package com.elms.EmployeeLeaveManagement.controller;

import com.elms.EmployeeLeaveManagement.model.Leave;
import com.elms.EmployeeLeaveManagement.service.LeaveService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/leaves")
@CrossOrigin(origins = "http://localhost:3000")
public class LeaveController {

    @Autowired
    private LeaveService leaveService;

    // POST /api/leaves/apply/{employeeId}
    @PostMapping("/apply/{employeeId}")
    public ResponseEntity<?> applyLeave(
            @PathVariable Long employeeId,
            @RequestBody Leave leave, jakarta.servlet.http.HttpSession session) {
        try {
            String name = leave.getFileName();
            if (session.getAttribute("employee") != null && name != null && !name.isBlank()
                    && session.getAttribute("upload:" + name) == null) {
                return ResponseEntity.badRequest().body(Map.of("error", "Please upload your attachment again"));
            }
            Leave saved = leaveService.applyLeave(employeeId, leave);
            session.removeAttribute("upload:" + name);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // GET /api/leaves — all leaves (admin)
    @GetMapping
    public List<Leave> getAllLeaves() {
        return leaveService.getAllLeaves();
    }

    // GET /api/leaves/pending — pending leaves (admin)
    @GetMapping("/pending")
    public List<Leave> getPending() {
        return leaveService.getLeavesByStatus(Leave.LeaveStatus.PENDING);
    }

    // GET /api/leaves/employee/{employeeId} — employee's leaves
    @GetMapping("/employee/{employeeId}")
    public List<Leave> getByEmployee(@PathVariable Long employeeId) {
        return leaveService.getLeavesByEmployee(employeeId);
    }

    // GET /api/leaves/employee/{employeeId}/counts — dashboard counts
    @GetMapping("/employee/{employeeId}/counts")
    public ResponseEntity<?> getCounts(@PathVariable Long employeeId) {
        return ResponseEntity.ok(leaveService.getLeaveCounts(employeeId));
    }

    // GET /api/leaves/{id} — single leave
    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(leaveService.getLeaveById(id));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    // PUT /api/leaves/{id}/approve
    @PutMapping("/{id}/approve")
    public ResponseEntity<?> approve(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        try {
            String comment = body != null ? body.getOrDefault("adminComment", "") : "";
            return ResponseEntity.ok(leaveService.approveLeave(id, comment));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/leaves/{id}/reject
    @PutMapping("/{id}/reject")
    public ResponseEntity<?> reject(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        try {
            String comment = body.getOrDefault("adminComment", "");
            return ResponseEntity.ok(leaveService.rejectLeave(id, comment));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // DELETE /api/leaves/{id}/cancel
    @DeleteMapping("/{id}/cancel")
    public ResponseEntity<?> cancel(@PathVariable Long id) {
        try {
            leaveService.cancelLeave(id);
            return ResponseEntity.ok(Map.of("message", "Leave cancelled successfully"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}
