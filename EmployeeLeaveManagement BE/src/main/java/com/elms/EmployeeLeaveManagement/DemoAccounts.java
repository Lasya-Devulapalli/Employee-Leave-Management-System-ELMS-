package com.elms.EmployeeLeaveManagement;

import com.elms.EmployeeLeaveManagement.model.Admin;
import com.elms.EmployeeLeaveManagement.model.Employee;
import com.elms.EmployeeLeaveManagement.repository.AdminRepository;
import com.elms.EmployeeLeaveManagement.repository.EmployeeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Profile;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
@Profile("prod")
@RequiredArgsConstructor
public class DemoAccounts implements CommandLineRunner {
    public static final String ADMIN = "demo.admin@elms.example";
    public static final String EMPLOYEE = "demo.employee@elms.example";
    private final AdminRepository admins;
    private final EmployeeRepository employees;

    @Override
    @Transactional
    public void run(String... args) {
        var encoder = new BCryptPasswordEncoder();
        if (admins.findByEmail(ADMIN).isEmpty()) {
            Admin admin = new Admin();
            admin.setName("Demo Admin");
            admin.setEmail(ADMIN);
            admin.setPassword(encoder.encode("AdminDemo@26"));
            admins.save(admin);
        }
        if (!employees.existsByEmail(EMPLOYEE)) {
            Employee employee = new Employee();
            employee.setName("Demo Employee");
            employee.setEmail(EMPLOYEE);
            employee.setDepartment("Engineering");
            employee.setRole("Employee");
            employee.setStatus(Employee.Status.VERIFIED);
            employee.setPassword(encoder.encode("EmployeeDemo@26"));
            employees.save(employee);
        }
    }
}
