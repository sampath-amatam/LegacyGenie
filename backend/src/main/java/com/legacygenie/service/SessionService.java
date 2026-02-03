package com.legacygenie.service;

import com.legacygenie.model.UserSession;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Slf4j
@Service
public class SessionService {

    private final Map<String, UserSession> sessions = new ConcurrentHashMap<>();

    @Value("${legacygenie.session.timeout-minutes:30}")
    private int sessionTimeoutMinutes;

    /**
     * Create a new session after successful authentication
     */
    public UserSession createSession(String username, String password, String host, int port,
                                     String zoweToken, boolean rejectUnauthorized) {
        String sessionId = UUID.randomUUID().toString();

        UserSession session = UserSession.builder()
                .sessionId(sessionId)
                .username(username)
                .password(password)
                .host(host)
                .port(port)
                .zoweToken(zoweToken)
                .rejectUnauthorized(rejectUnauthorized)
                .createdAt(Instant.now())
                .expiresAt(Instant.now().plus(sessionTimeoutMinutes, ChronoUnit.MINUTES))
                .build();

        sessions.put(sessionId, session);
        log.info("Created session for user: {}", username);

        return session;
    }

    /**
     * Get session by ID
     */
    public Optional<UserSession> getSession(String sessionId) {
        UserSession session = sessions.get(sessionId);

        if (session == null) {
            return Optional.empty();
        }

        if (session.isExpired()) {
            sessions.remove(sessionId);
            log.info("Session expired for user: {}", session.getUsername());
            return Optional.empty();
        }

        return Optional.of(session);
    }

    /**
     * Invalidate a session (logout)
     */
    public void invalidateSession(String sessionId) {
        UserSession session = sessions.remove(sessionId);
        if (session != null) {
            log.info("Session invalidated for user: {}", session.getUsername());
        }
    }

    /**
     * Extend session expiry
     */
    public void extendSession(String sessionId) {
        UserSession session = sessions.get(sessionId);
        if (session != null) {
            session.setExpiresAt(Instant.now().plus(sessionTimeoutMinutes, ChronoUnit.MINUTES));
        }
    }

    /**
     * Clean up expired sessions (called periodically)
     */
    public void cleanupExpiredSessions() {
        sessions.entrySet().removeIf(entry -> entry.getValue().isExpired());
    }
}
