package com.elms.EmployeeLeaveManagement.controller;

import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
@Profile("prod")
public class FrontendController {
    @GetMapping({"/admin", "/admin/**", "/employee", "/employee/**"})
    public String frontend() {
        return "forward:/index.html";
    }
}
