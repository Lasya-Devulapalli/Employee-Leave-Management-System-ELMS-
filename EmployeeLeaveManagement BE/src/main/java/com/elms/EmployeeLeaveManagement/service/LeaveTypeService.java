package com.elms.EmployeeLeaveManagement.service;

import com.elms.EmployeeLeaveManagement.model.LeaveType;
import com.elms.EmployeeLeaveManagement.repository.LeaveTypeRepository;
import jakarta.annotation.PostConstruct;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
public class LeaveTypeService {

    @Autowired
    private LeaveTypeRepository leaveTypeRepository;

    // Auto-seed the 5 existing leave types on first startup
    @PostConstruct
    public void seedLeaveTypes() {
        if (leaveTypeRepository.count() == 0) {
            List<LeaveType> defaults = List.of(
                    createType("Casual Leave",      "CL",  10, false),
                    createType("Sick Leave",         "SL",  10, true),
                    createType("Study Leave",        "STL", 30, false),
                    createType("Leave Without Pay",  "LWP", 0,  false),
                    createType("Earned Leave",       "EL",  15, true)
            );
            leaveTypeRepository.saveAll(defaults);
        }
    }

    private LeaveType createType(String name, String abbr, int days, boolean cf) {
        LeaveType lt = new LeaveType();
        lt.setName(name);
        lt.setAbbr(abbr);
        lt.setMaxDays(days);
        lt.setCarryForward(cf);
        return lt;
    }

    public List<LeaveType> getAll() {
        return leaveTypeRepository.findAll();
    }

    public LeaveType add(String name, String abbr, int maxDays, boolean carryForward) {
        if (name == null || name.trim().isEmpty())
            throw new RuntimeException("Leave type name is required");
        if (abbr == null || abbr.trim().isEmpty())
            throw new RuntimeException("Abbreviation is required");
        if (leaveTypeRepository.existsByNameIgnoreCase(name.trim()))
            throw new RuntimeException("Leave type name already exists");
        if (leaveTypeRepository.existsByAbbrIgnoreCase(abbr.trim()))
            throw new RuntimeException("Abbreviation already exists");

        LeaveType lt = new LeaveType();
        lt.setName(name.trim());
        lt.setAbbr(abbr.trim().toUpperCase());
        lt.setMaxDays(maxDays);
        lt.setCarryForward(carryForward);
        return leaveTypeRepository.save(lt);
    }

    public LeaveType update(Long id, String name, String abbr, int maxDays, boolean carryForward) {
        LeaveType lt = leaveTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found"));

        // Check name uniqueness (excluding self)
        leaveTypeRepository.findAll().stream()
                .filter(x -> !x.getId().equals(id) && x.getName().equalsIgnoreCase(name.trim()))
                .findFirst()
                .ifPresent(x -> { throw new RuntimeException("Leave type name already exists"); });

        lt.setName(name.trim());
        lt.setAbbr(abbr.trim().toUpperCase());
        lt.setMaxDays(maxDays);
        lt.setCarryForward(carryForward);
        return leaveTypeRepository.save(lt);
    }

    public void delete(Long id) {
        leaveTypeRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Leave type not found"));
        leaveTypeRepository.deleteById(id);
    }
}