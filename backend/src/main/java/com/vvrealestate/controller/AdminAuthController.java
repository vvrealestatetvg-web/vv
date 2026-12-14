package com.vvrealestate.controller;

import com.vvrealestate.dto.AdminDtos.AdminUserResponse;
import com.vvrealestate.dto.AdminDtos.LoginRequest;
import com.vvrealestate.security.AdminPrincipal;
import com.vvrealestate.security.JwtTokenProvider;
import com.vvrealestate.service.AuditLogService;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.Duration;

@RestController
@RequestMapping("/api/admin/auth")
public class AdminAuthController {

    private final AuthenticationManager authenticationManager;
    private final JwtTokenProvider jwtTokenProvider;
    private final AuditLogService auditLogService;
    private final String cookieName;
    private final boolean cookieSecure;
    private final String cookieSameSite;
    private final long expirationMinutes;

    public AdminAuthController(
            AuthenticationManager authenticationManager,
            JwtTokenProvider jwtTokenProvider,
            AuditLogService auditLogService,
            @Value("${app.security.cookie-name:VV_ADMIN_TOKEN}") String cookieName,
            @Value("${app.security.cookie-secure:false}") boolean cookieSecure,
            @Value("${app.security.cookie-same-site:Lax}") String cookieSameSite,
            @Value("${app.security.jwt-expiration-minutes:480}") long expirationMinutes) {
        this.authenticationManager = authenticationManager;
        this.jwtTokenProvider = jwtTokenProvider;
        this.auditLogService = auditLogService;
        this.cookieName = cookieName;
        this.cookieSecure = cookieSecure;
        this.cookieSameSite = cookieSameSite;
        this.expirationMinutes = expirationMinutes;
    }

    @PostMapping("/login")
    public ResponseEntity<AdminUserResponse> login(@Valid @RequestBody LoginRequest request, HttpServletResponse response) {
        Authentication auth = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.username().trim(), request.password()));

        AdminPrincipal principal = (AdminPrincipal) auth.getPrincipal();
        String token = jwtTokenProvider.generateToken(principal);

        ResponseCookie cookie = ResponseCookie.from(cookieName, token)
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite)
                .path("/")
                .maxAge(Duration.ofMinutes(expirationMinutes))
                .build();

        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        auditLogService.log(principal.getId(), "ADMIN_LOGIN", "ADMIN_USER", String.valueOf(principal.getId()), "Login successful");

        return ResponseEntity.ok(new AdminUserResponse(principal.getId(), principal.getUsername(), principal.getRole()));
    }

    @PostMapping("/logout")
    public ResponseEntity<Void> logout(HttpServletResponse response, @AuthenticationPrincipal AdminPrincipal principal) {
        ResponseCookie cookie = ResponseCookie.from(cookieName, "")
                .httpOnly(true)
                .secure(cookieSecure)
                .sameSite(cookieSameSite)
                .path("/")
                .maxAge(0)
                .build();
        response.addHeader(HttpHeaders.SET_COOKIE, cookie.toString());
        if (principal != null) {
            auditLogService.log(principal.getId(), "ADMIN_LOGOUT", "ADMIN_USER", String.valueOf(principal.getId()), null);
        }
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<AdminUserResponse> me(@AuthenticationPrincipal AdminPrincipal principal) {
        return ResponseEntity.ok(new AdminUserResponse(principal.getId(), principal.getUsername(), principal.getRole()));
    }
}
