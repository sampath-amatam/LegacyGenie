package com.legacygenie.ai;

import com.legacygenie.mcp.McpTool;
import com.legacygenie.model.UserSession;

import java.util.List;

/**
 * AI Provider abstraction - allows LegacyGenie to work with any AI model
 */
public interface AiProvider {

    /**
     * Send a chat message with available MCP tools
     *
     * @param userMessage     The user's message
     * @param availableTools  List of MCP tools the AI can use
     * @param session         User session with conversation history
     * @return AI response with any tool calls made
     */
    AiResponse chat(String userMessage, List<McpTool> availableTools, UserSession session);

    /**
     * Get the provider name for logging/display
     */
    String getProviderName();

    /**
     * Check if the provider is properly configured
     */
    boolean isConfigured();
}
