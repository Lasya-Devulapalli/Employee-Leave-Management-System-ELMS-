package com.elms.EmployeeLeaveManagement.controller;

import com.elms.EmployeeLeaveManagement.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
@CrossOrigin(origins = "http://localhost:3000")
public class AdminController {

    @Autowired
    private AdminService adminService;




    // POST /api/admin/login
    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody Map<String, String> body) {
        String email    = body.get("email");
        String password = body.get("password");

        return adminService.login(email, password)
                .map(admin -> ResponseEntity.ok((Object) admin))
                .orElse(ResponseEntity.badRequest()
                        .body(Map.of("error", "Invalid email or password")));
    }
}