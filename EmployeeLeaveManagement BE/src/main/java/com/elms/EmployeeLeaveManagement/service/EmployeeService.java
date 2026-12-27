package com.elms.EmployeeLeaveManagement.service;

import com.elms.EmployeeLeaveManagement.model.Employee;
import com.elms.EmployeeLeaveManagement.repository.EmployeeRepository;
import com.elms.EmployeeLeaveManagement.repository.LeaveRepository;
import com.elms.EmployeeLeaveManagement.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.util.List;
import java.util.Optional;

@Service
public class EmployeeService {
    private final org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder encoder =
            new org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder();

    private boolean matches(String raw, String stored) {
        if (raw == null || stored == null) return false;
        return stored.startsWith("$2") ? encoder.matches(raw, stored) : stored.equals(raw);
    }

    @Autowired
    private EmployeeRepository employeeRepository;

    @Autowired
    private LeaveRepository leaveRepository;

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private NotificationService notificationService;

    public Employee register(Employee employee) {
        if (employeeRepository.existsByEmail(employee.getEmail())) {
            throw new RuntimeException("Email already registered");
        }
        employee.setStatus(Employee.Status.PENDING);
        employee.setId(null);
        employee.setPassword(encoder.encode(employee.getPassword()));
        Employee saved = employeeRepository.save(employee);
        notificationService.notifyAdminEmployeeRegistered(saved.getName());
        return saved;
    }

    public List<Employee> getAllEmployees() {
        return employeeRepository.findAll();
    }

    public List<Employee> getByStatus(Employee.Status status) {
        return employeeRepository.findByStatus(status);
    }

    public Optional<Employee> getById(Long id) {
        return employeeRepository.findById(id);
    }

    public Employee verifyEmployee(Long id) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setStatus(Employee.Status.VERIFIED);
        Employee saved = employeeRepository.save(emp);
        notificationService.notifyEmployeeVerified(id);
        return saved;
    }

    public Employee declineEmployee(Long id) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setStatus(Employee.Status.DECLINED);
        Employee saved = employeeRepository.save(emp);
        notificationService.notifyEmployeeDeclined(id);
        return saved;
    }

    public Employee updateEmployee(Long id, Employee updated) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        emp.setName(updated.getName());
        emp.setPhone(updated.getPhone());
        emp.setDepartment(updated.getDepartment());
        emp.setRole(updated.getRole());
        emp.setCity(updated.getCity());
        emp.setAddress(updated.getAddress());
        return employeeRepository.save(emp);
    }

    // ✅ Delete employee + all their leaves and notifications first
    @Transactional
    public void deleteEmployee(Long id) {
        employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));

        // Delete related leaves first (foreign key constraint)
        leaveRepository.deleteByEmployeeId(id);

        // Delete related notifications
        notificationRepository.deleteByUserId(id);

        // Now safe to delete employee
        employeeRepository.deleteById(id);
    }

    public Optional<Employee> login(String email, String password) {
        return employeeRepository.findByEmail(email)
                .filter(emp -> matches(password, emp.getPassword())
                        && emp.getStatus() == Employee.Status.VERIFIED);
    }

    public void changePassword(Long id, String currentPassword, String newPassword) {
        Employee emp = employeeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Employee not found"));
        if (!matches(currentPassword, emp.getPassword())) {
            throw new RuntimeException("Current password is incorrect");
        }
        if (newPassword == null || newPassword.trim().length() < 6) {
            throw new RuntimeException("New password must be at least 6 characters");
        }
        emp.setPassword(encoder.encode(newPassword));
        employeeRepository.save(emp);
    }
}
