package com.legacygenie.model;

import lombok.Builder;
import lombok.Data;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Data
@Builder
public class UserSession {

    private String sessionId;
    private String username;
    private String password;
    private String host;
    private int port;
    private String zoweToken;
    private boolean rejectUnauthorized;
    private Instant createdAt;
    private Instant expiresAt;

    @Builder.Default
    private List<ConversationMessage> conversationHistory = new ArrayList<>();

    @Data
    @Builder
    public static class ConversationMessage {
        private String role; // "user" or "assistant"
        private String content;
        private Instant timestamp;
    }

    public boolean isExpired() {
        return Instant.now().isAfter(expiresAt);
    }

    public void addMessage(String role, String content) {
        conversationHistory.add(ConversationMessage.builder()
                .role(role)
                .content(content)
                .timestamp(Instant.now())
                .build());
    }
}
