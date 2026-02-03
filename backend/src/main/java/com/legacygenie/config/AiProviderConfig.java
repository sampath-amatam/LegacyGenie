package com.legacygenie.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "legacygenie.ai")
public class AiProviderConfig {

    private String provider = "claude";

    private ClaudeConfig claude = new ClaudeConfig();
    private OpenAiConfig openai = new OpenAiConfig();
    private GeminiConfig gemini = new GeminiConfig();
    private AzureConfig azure = new AzureConfig();
    private BedrockConfig bedrock = new BedrockConfig();

    @Data
    public static class ClaudeConfig {
        private String apiKey;
        private String model = "claude-sonnet-4-20250514";
        private String baseUrl = "https://api.anthropic.com";
    }

    @Data
    public static class OpenAiConfig {
        private String apiKey;
        private String model = "gpt-4-turbo";
        private String baseUrl = "https://api.openai.com";
    }

    @Data
    public static class GeminiConfig {
        private String apiKey;
        private String model = "gemini-pro";
    }

    @Data
    public static class AzureConfig {
        private String endpoint;
        private String apiKey;
        private String deployment = "gpt-4";
    }

    @Data
    public static class BedrockConfig {
        private String region = "us-east-1";
        private String modelId = "anthropic.claude-3-sonnet-20240229-v1:0";
    }
}
