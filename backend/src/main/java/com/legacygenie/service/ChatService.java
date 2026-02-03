package com.legacygenie.service;

import com.legacygenie.ai.AiProvider;
import com.legacygenie.ai.AiProviderFactory;
import com.legacygenie.ai.AiResponse;
import com.legacygenie.mcp.McpClient;
import com.legacygenie.mcp.McpTool;
import com.legacygenie.model.ChatRequest;
import com.legacygenie.model.ChatResponse;
import com.legacygenie.model.UserSession;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class ChatService {

    private final AiProviderFactory aiProviderFactory;
    private final McpClient mcpClient;

    /**
     * Process a chat message
     */
    public ChatResponse processMessage(ChatRequest request, UserSession session) {
        log.info("Processing message for user: {}", session.getUsername());

        AiProvider provider = aiProviderFactory.getProvider();
        List<McpTool> tools = mcpClient.getAvailableTools();
        List<ChatResponse.ToolCall> executedToolCalls = new ArrayList<>();

        // Add user message to history
        session.addMessage("user", request.getMessage());

        // Initial AI call
        AiResponse aiResponse = provider.chat(request.getMessage(), tools, session);

        // Execute tool calls if needed
        while (aiResponse.isRequiresToolExecution()) {
            for (AiResponse.ToolCallRequest toolCall : aiResponse.getToolCalls()) {
                log.info("Executing tool: {}", toolCall.getToolName());

                Object result = mcpClient.executeTool(
                        toolCall.getToolName(),
                        toolCall.getArguments(),
                        session
                );

                executedToolCalls.add(ChatResponse.ToolCall.builder()
                        .tool(toolCall.getToolName())
                        .args(toolCall.getArguments())
                        .result(result)
                        .build());
            }

            // Send tool results back to AI for final response
            String toolResultsSummary = formatToolResults(executedToolCalls);
            aiResponse = provider.chat(
                    "Tool results:\n" + toolResultsSummary + "\n\nPlease summarize the results for the user.",
                    List.of(), // No tools for the summary call
                    session
            );
        }

        // Add assistant response to history
        session.addMessage("assistant", aiResponse.getTextResponse());

        return ChatResponse.builder()
                .response(aiResponse.getTextResponse())
                .conversationId(session.getSessionId())
                .toolCalls(executedToolCalls)
                .build();
    }

    private String formatToolResults(List<ChatResponse.ToolCall> toolCalls) {
        StringBuilder sb = new StringBuilder();
        for (ChatResponse.ToolCall tc : toolCalls) {
            sb.append("Tool: ").append(tc.getTool()).append("\n");
            sb.append("Result: ").append(tc.getResult()).append("\n\n");
        }
        return sb.toString();
    }
}
