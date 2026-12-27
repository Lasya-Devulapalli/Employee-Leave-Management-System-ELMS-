package com.elms.EmployeeLeaveManagement.service;

import com.elms.EmployeeLeaveManagement.model.Admin;
import com.elms.EmployeeLeaveManagement.repository.AdminRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.Optional;

@Service
public class AdminService {
    @org.springframework.beans.factory.annotation.Value("${ADMIN_PASSWORD:}")
    private String deploymentPassword;

    @Autowired
    private AdminRepository adminRepository;

    public Optional<Admin> login(String email, String password) {
        if (!deploymentPassword.isBlank() && "admin@elms.example".equalsIgnoreCase(email)) {
            if (!deploymentPassword.equals(password)) return Optional.empty();
            Admin admin = new Admin();
            admin.setId(1L);
            admin.setEmail("admin@elms.example");
            admin.setName("ELMS Admin");
            return Optional.of(admin);
        }
        return adminRepository.findByEmail(email)
                .filter(admin -> password != null && (admin.getPassword().startsWith("$2")
                    ? new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder()
                        .matches(password, admin.getPassword())
                    : admin.getPassword().equals(password)));
    }

    public Admin getById(Long id) {
        return adminRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Admin not found"));
    }
}
