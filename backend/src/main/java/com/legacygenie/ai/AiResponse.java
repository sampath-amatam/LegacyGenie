package com.legacygenie.ai;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AiResponse {

    private String textResponse;

    @Builder.Default
    private List<ToolCallRequest> toolCalls = new ArrayList<>();

    private boolean requiresToolExecution;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ToolCallRequest {
        private String id;
        private String toolName;
        private Map<String, Object> arguments;
    }
}
