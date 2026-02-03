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
public class OpenAiProvider implements AiProvider {

    private final AiProviderConfig config;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    @Override
    public String getProviderName() {
        return "GPT-4 (OpenAI)";
    }

    @Override
    public boolean isConfigured() {
        return config.getOpenai().getApiKey() != null &&
               !config.getOpenai().getApiKey().isEmpty();
    }

    @Override
    public AiResponse chat(String userMessage, List<McpTool> availableTools, UserSession session) {
        log.debug("Sending message to OpenAI: {}", userMessage);

        WebClient client = webClientBuilder
                .baseUrl(config.getOpenai().getBaseUrl())
                .build();

        ObjectNode requestBody = buildRequestBody(userMessage, availableTools, session);

        String responseJson = client.post()
                .uri("/v1/chat/completions")
                .header("Authorization", "Bearer " + config.getOpenai().getApiKey())
                .contentType(MediaType.APPLICATION_JSON)
                .bodyValue(requestBody.toString())
                .retrieve()
                .bodyToMono(String.class)
                .block();

        return parseResponse(responseJson);
    }

    private ObjectNode buildRequestBody(String userMessage, List<McpTool> tools, UserSession session) {
        ObjectNode body = objectMapper.createObjectNode();
        body.put("model", config.getOpenai().getModel());
        body.put("max_tokens", 4096);

        // Messages
        ArrayNode messages = body.putArray("messages");

        // System message
        ObjectNode systemMsg = messages.addObject();
        systemMsg.put("role", "system");
        systemMsg.put("content", buildSystemPrompt());

        // Conversation history
        for (UserSession.ConversationMessage msg : session.getConversationHistory()) {
            ObjectNode historyMsg = messages.addObject();
            historyMsg.put("role", msg.getRole());
            historyMsg.put("content", msg.getContent());
        }

        // Current user message
        ObjectNode userMsg = messages.addObject();
        userMsg.put("role", "user");
        userMsg.put("content", userMessage);

        // Tools (OpenAI format)
        if (tools != null && !tools.isEmpty()) {
            ArrayNode toolsArray = body.putArray("tools");
            for (McpTool tool : tools) {
                ObjectNode toolNode = toolsArray.addObject();
                toolNode.put("type", "function");

                ObjectNode functionNode = toolNode.putObject("function");
                functionNode.put("name", tool.getName());
                functionNode.put("description", tool.getDescription());
                functionNode.set("parameters", objectMapper.valueToTree(tool.getInputSchema()));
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
            """;
    }

    private AiResponse parseResponse(String responseJson) {
        try {
            JsonNode response = objectMapper.readTree(responseJson);
            JsonNode choices = response.get("choices");

            if (choices != null && choices.isArray() && choices.size() > 0) {
                JsonNode message = choices.get(0).get("message");
                String content = message.has("content") && !message.get("content").isNull()
                        ? message.get("content").asText()
                        : "";

                List<AiResponse.ToolCallRequest> toolCalls = new ArrayList<>();
                JsonNode toolCallsNode = message.get("tool_calls");

                if (toolCallsNode != null && toolCallsNode.isArray()) {
                    for (JsonNode tc : toolCallsNode) {
                        JsonNode function = tc.get("function");
                        Map<String, Object> args = objectMapper.readValue(
                                function.get("arguments").asText(),
                                Map.class
                        );

                        toolCalls.add(AiResponse.ToolCallRequest.builder()
                                .id(tc.get("id").asText())
                                .toolName(function.get("name").asText())
                                .arguments(args)
                                .build());
                    }
                }

                return AiResponse.builder()
                        .textResponse(content)
                        .toolCalls(toolCalls)
                        .requiresToolExecution(!toolCalls.isEmpty())
                        .build();
            }

            return AiResponse.builder()
                    .textResponse("No response received from OpenAI")
                    .build();

        } catch (Exception e) {
            log.error("Failed to parse OpenAI response", e);
            return AiResponse.builder()
                    .textResponse("Sorry, I encountered an error processing the response.")
                    .build();
        }
    }
}
