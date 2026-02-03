package com.legacygenie.controller;

import com.legacygenie.model.ChatRequest;
import com.legacygenie.model.ChatResponse;
import com.legacygenie.model.UserSession;
import com.legacygenie.service.ChatService;
import com.legacygenie.service.SessionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/chat")
@RequiredArgsConstructor
public class ChatController {

    private final ChatService chatService;
    private final SessionService sessionService;

    private static final String SESSION_COOKIE_NAME = "LEGACYGENIE_SESSION";

    @PostMapping
    public ResponseEntity<?> chat(
            @Valid @RequestBody ChatRequest request,
            @CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionId) {

        // Validate session
        if (sessionId == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Not authenticated"));
        }

        UserSession session = sessionService.getSession(sessionId)
                .orElse(null);

        if (session == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Session expired"));
        }

        try {
            // Extend session on activity
            sessionService.extendSession(sessionId);

            // Process the message
            ChatResponse response = chatService.processMessage(request, session);
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            log.error("Error processing chat message", e);
            return ResponseEntity.status(500)
                    .body(Map.of("error", "Failed to process message: " + e.getMessage()));
        }
    }

    @GetMapping("/history")
    public ResponseEntity<?> getHistory(
            @CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionId) {

        if (sessionId == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Not authenticated"));
        }

        UserSession session = sessionService.getSession(sessionId).orElse(null);

        if (session == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Session expired"));
        }

        return ResponseEntity.ok(Map.of("history", session.getConversationHistory()));
    }

    @DeleteMapping("/history")
    public ResponseEntity<?> clearHistory(
            @CookieValue(name = SESSION_COOKIE_NAME, required = false) String sessionId) {

        if (sessionId == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Not authenticated"));
        }

        UserSession session = sessionService.getSession(sessionId).orElse(null);

        if (session == null) {
            return ResponseEntity.status(401)
                    .body(Map.of("error", "Session expired"));
        }

        session.getConversationHistory().clear();
        return ResponseEntity.ok(Map.of("success", true));
    }
}
