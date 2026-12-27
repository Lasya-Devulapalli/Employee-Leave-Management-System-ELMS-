package com.elms.EmployeeLeaveManagement;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Base64;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Profile;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
@Profile("prod")
@Order(1)
public class PrivateDeployment extends OncePerRequestFilter {
    private final byte[] expected;

    public PrivateDeployment(@Value("${SITE_PASSWORD}") String password) {
        if (password.isBlank()) throw new IllegalArgumentException("Missing site password");
        String token = Base64.getEncoder().encodeToString(("elms:" + password).getBytes(StandardCharsets.UTF_8));
        expected = ("Basic " + token).getBytes(StandardCharsets.US_ASCII);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws IOException, ServletException {
        response.setHeader("Cache-Control", "private, no-store");
        response.setHeader("X-Content-Type-Options", "nosniff");
        String auth = request.getHeader("Authorization");
        if (auth == null || !MessageDigest.isEqual(expected, auth.getBytes(StandardCharsets.US_ASCII))) {
            response.setHeader("WWW-Authenticate", "Basic realm=\"ELMS\"");
            response.setStatus(401);
            return;
        }
        chain.doFilter(request, response);
    }
}
