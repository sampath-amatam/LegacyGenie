package com.legacygenie.controller;

import com.legacygenie.model.LoginRequest;
import com.legacygenie.model.LoginResponse;
import com.legacygenie.model.UserSession;
import com.legacygenie.service.AuthService;
import com.legacygenie.service.SessionService;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Slf4j
@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AuthService authService;
    private final SessionService sessionService;

    private static final String SESSION_COOKIE_NAME = "LEGACYGENIE_SESSION";

    @PostMapping("/login")
    public ResponseEntity<LoginResponse> login(
            @Valid @RequestBody LoginRequest request,
            HttpServletResponse response) {
        try {
            UserSession session = authService.authenticate(request);

            // Set session cookie
            Cookie cookie = new Cookie(SESSION_COOKIE_NAME, session.getSessionId());
            cookie.setHttpOnly(true);
            cookie.setSecure(true);
            cookie.setPath("/");
            cookie.setMaxAge(30 * 60); // 30 minutes
            response.addCookie(cookie);

            return ResponseEntity.ok(new LoginResponse(true, "Login successful", session.getUsername()));

        } catch (AuthService.AuthenticationException e) {
            return ResponseEntity.status(401)
                    .body(new LoginResponse(false, e.getMessage(), null));
        }
    }

    @PostMapping("/logout")
    public ResponseEntity<LoginResponse> logout(
            @CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionId,
            HttpServletResponse response) {

        if (sessionId != null) {
            sessionService.invalidateSession(sessionId);
        }

        // Clear the cookie
        Cookie cookie = new Cookie(SESSION_COOKIE_NAME, "");
        cookie.setHttpOnly(true);
        cookie.setSecure(true);
        cookie.setPath("/");
        cookie.setMaxAge(0);
        response.addCookie(cookie);

        return ResponseEntity.ok(new LoginResponse(true, "Logged out successfully", null));
    }

    @GetMapping("/check")
    public ResponseEntity<LoginResponse> checkSession(
            @CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionId) {

        if (sessionId == null) {
            return ResponseEntity.status(401)
                    .body(new LoginResponse(false, "Not authenticated", null));
        }

        return sessionService.getSession(sessionId)
                .map(session -> ResponseEntity.ok(
                        new LoginResponse(true, "Authenticated", session.getUsername())))
                .orElse(ResponseEntity.status(401)
                        .body(new LoginResponse(false, "Session expired", null)));
    }
}
