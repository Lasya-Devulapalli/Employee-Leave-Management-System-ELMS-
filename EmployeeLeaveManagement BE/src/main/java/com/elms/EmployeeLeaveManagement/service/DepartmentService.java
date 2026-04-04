package com.elms.EmployeeLeaveManagement.service;

import com.elms.EmployeeLeaveManagement.model.Department;
import com.elms.EmployeeLeaveManagement.repository.DepartmentRepository;
import com.elms.EmployeeLeaveManagement.repository.EmployeeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DepartmentService {

    @Autowired
    private DepartmentRepository departmentRepository;

    @Autowired
    private EmployeeRepository employeeRepository;

    // Get all departments with real employee counts
    public List<Map<String, Object>> getAllWithCounts() {
        List<Department> depts = departmentRepository.findAll();

        // Count verified employees per department name
        Map<String, Long> counts = employeeRepository.findAll().stream()
                .filter(e -> e.getDepartment() != null && !e.getDepartment().isEmpty())
                .collect(Collectors.groupingBy(
                        e -> e.getDepartment().trim(),
                        Collectors.counting()
                ));

        return depts.stream().map(d -> Map.<String, Object>of(
                "id",           d.getId(),
                "name",         d.getName(),
                "createdAt",    d.getCreatedAt(),
                "employeeCount", counts.getOrDefault(d.getName().trim(), 0L)
        )).collect(Collectors.toList());
    }

    public Department addDepartment(String name) {
        if (departmentRepository.existsByNameIgnoreCase(name.trim())) {
            throw new RuntimeException("Department already exists");
        }
        Department dept = new Department();
        dept.setName(name.trim());
        return departmentRepository.save(dept);
    }

    public Department updateDepartment(Long id, String newName) {
        Department dept = departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));
        if (departmentRepository.existsByNameIgnoreCase(newName.trim())) {
            throw new RuntimeException("Department name already exists");
        }
        dept.setName(newName.trim());
        return departmentRepository.save(dept);
    }

    public void deleteDepartment(Long id) {
        departmentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Department not found"));
        departmentRepository.deleteById(id);
    }

    public long getTotalEmployees() {
        return employeeRepository.count();
    }
}