package com.elms.EmployeeLeaveManagement.controller;

import com.elms.EmployeeLeaveManagement.model.LeaveType;
import com.elms.EmployeeLeaveManagement.service.LeaveTypeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/leave-types")
@CrossOrigin(origins = "http://localhost:3000")
public class LeaveTypeController {

    @Autowired
    private LeaveTypeService leaveTypeService;

    // GET /api/leave-types
    @GetMapping
    public ResponseEntity<?> getAll() {
        return ResponseEntity.ok(leaveTypeService.getAll());
    }

    // POST /api/leave-types
    @PostMapping
    public ResponseEntity<?> add(@RequestBody Map<String, Object> body) {
        try {
            String name  = (String) body.get("name");
            String abbr  = (String) body.get("abbr");
            int maxDays  = Integer.parseInt(body.getOrDefault("maxDays", "0").toString());
            boolean cf   = Boolean.parseBoolean(body.getOrDefault("carryForward", "false").toString());
            LeaveType saved = leaveTypeService.add(name, abbr, maxDays, cf);
            return ResponseEntity.ok(saved);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // PUT /api/leave-types/{id}
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        try {
            String name  = (String) body.get("name");
            String abbr  = (String) body.get("abbr");
            int maxDays  = Integer.parseInt(body.getOrDefault("maxDays", "0").toString());
            boolean cf   = Boolean.parseBoolean(body.getOrDefault("carryForward", "false").toString());
            LeaveType updated = leaveTypeService.update(id, name, abbr, maxDays, cf);
            return ResponseEntity.ok(updated);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    // DELETE /api/leave-types/{id}
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id) {
        try {
            leaveTypeService.delete(id);
            return ResponseEntity.ok(Map.of("message", "Leave type deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }
}