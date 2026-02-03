package com.legacygenie.ai.providers;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.legacygenie.ai.AiProvider;
import com.legacygenie.ai.AiResponse;
import com.legacygenie.config.AiProviderConfig;
import com.legacygenie.mcp.McpTool;
import com.legacygenie.model.UserSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.*;

@Slf4j
@Component
@RequiredArgsConstructor
public class ClaudeProvider implements AiProvider {

    private final AiProviderConfig config;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    @Override
    public String getProviderName() {
        return "Claude (Anthropic)";
    }

    @Override
    public boolean isConfigured() {
        return config.getClaude().getApiKey() != null &&
               !config.getClaude().getApiKey().isEmpty();
    }

    @Override
    public AiResponse chat(String userMessage, List<McpTool> availableTools, UserSession session) {
        log.debug("Sending message to Claude: {}", userMessage);

        WebClient client = webClientBuilder
                .baseUrl(config.getClaude().getBaseUrl())
                .build();

        ObjectNode requestBody = buildRequestBody(userMessage, availableTools, session);

        String responseJson = client.post()
                .uri("/v1/messages")
                .header("x-api-key", config.getClaude().getApiKey())
                .header("anthropic-version", "2023-06-01")
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody.toString())
                .retrieve()
                .bodyToMono(String.class)
                .block();

        return parseResponse(responseJson);
    }

    private ObjectNode buildRequestBody(String userMessage, List<McpTool> tools, UserSession session) {
        ObjectNode body = objectMapper.createObjectNode();
        body.put("model", config.getClaude().getModel());
        body.put("max_tokens", 4096);

        // System prompt
        body.put("system", buildSystemPrompt());

        // Messages with history
        ArrayNode messages = body.putArray("messages");

        // Add conversation history
        for (UserSession.ConversationMessage msg : session.getConversationHistory()) {
            ObjectNode historyMsg = messages.addObject();
            historyMsg.put("role", msg.getRole());
            historyMsg.put("content", msg.getContent());
        }

        // Add current user message
        ObjectNode userMsg = messages.addObject();
        userMsg.put("role", "user");
        userMsg.put("content", userMessage);

        // Add tools
        if (tools != null && !tools.isEmpty()) {
            ArrayNode toolsArray = body.putArray("tools");
            for (McpTool tool : tools) {
                ObjectNode toolNode = toolsArray.addObject();
                toolNode.put("name", tool.getName());
                toolNode.put("description", tool.getDescription());
                toolNode.set("input_schema", objectMapper.valueToTree(tool.getInputSchema()));
            }
        }

        return body;
    }

    private String buildSystemPrompt() {
        return """
            You are LegacyGenie, an AI assistant specialized in IBM mainframe operations.
            You help users interact with their mainframe systems using natural language.

            You have access to tools for:
            - Dataset operations (list, read, write, create, delete datasets)
            - Job management (submit, monitor, cancel jobs, view output)

            When users ask about mainframe operations, use the appropriate tools to help them.
            Always explain what you're doing and provide clear, helpful responses.
            If an operation fails, explain the error and suggest solutions.

            Be concise but informative. Format output clearly for readability.
            """;
    }

    private AiResponse parseResponse(String responseJson) {
        try {
            JsonNode response = objectMapper.readTree(responseJson);
            JsonNode content = response.get("content");

            AiResponse.AiResponseBuilder builder = AiResponse.builder();
            StringBuilder textBuilder = new StringBuilder();
            List<AiResponse.ToolCallRequest> toolCalls = new ArrayList<>();

            if (content != null && content.isArray()) {
                for (JsonNode block : content) {
                    String type = block.get("type").asText();

                    if ("text".equals(type)) {
                        textBuilder.append(block.get("text").asText());
                    } else if ("tool_use".equals(type)) {
                        AiResponse.ToolCallRequest toolCall = AiResponse.ToolCallRequest.builder()
                                .id(block.get("id").asText())
                                .toolName(block.get("name").asText())
                                .arguments(objectMapper.convertValue(block.get("input"), Map.class))
                                .build();
                        toolCalls.add(toolCall);
                    }
                }
            }

            return builder
                    .textResponse(textBuilder.toString())
                    .toolCalls(toolCalls)
                    .requiresToolExecution(!toolCalls.isEmpty())
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse Claude response", e);
            return AiResponse.builder()
                    .textResponse("Sorry, I encountered an error processing the response.")
                    .build();
        }
    }
}
