package com.elms.EmployeeLeaveManagement.controller;

import jakarta.servlet.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
public class SessionController {
    static void signIn(HttpServletRequest request, String key, Object value) {
        logoutSession(request);
        request.getSession().setAttribute(key, value);
    }

    private static void logoutSession(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) session.invalidate();
    }

    @PostMapping("/api/logout")
    public void logout(HttpServletRequest request) {
        logoutSession(request);
    }
}
