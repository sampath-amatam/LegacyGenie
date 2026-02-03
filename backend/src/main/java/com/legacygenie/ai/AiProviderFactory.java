package com.legacygenie.ai;

import com.legacygenie.ai.providers.ClaudeProvider;
import com.legacygenie.ai.providers.OpenAiProvider;
import com.legacygenie.config.AiProviderConfig;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

import java.util.HashMap;
import java.util.Map;

@Slf4j
@Component
@RequiredArgsConstructor
public class AiProviderFactory {

    private final AiProviderConfig config;
    private final ClaudeProvider claudeProvider;
    private final OpenAiProvider openAiProvider;

    private final Map<String, AiProvider> providers = new HashMap<>();

    @PostConstruct
    public void init() {
        providers.put("claude", claudeProvider);
        providers.put("openai", openAiProvider);
        // Add more providers as needed: gemini, azure, bedrock

        log.info("AI Provider configured: {}", config.getProvider());
    }

    /**
     * Get the configured AI provider
     */
    public AiProvider getProvider() {
        String providerName = config.getProvider().toLowerCase();
        AiProvider provider = providers.get(providerName);

        if (provider == null) {
            throw new IllegalStateException("Unknown AI provider: " + providerName);
        }

        if (!provider.isConfigured()) {
            throw new IllegalStateException("AI provider '" + providerName + "' is not properly configured. Check API key.");
        }

        return provider;
    }

    /**
     * Get a specific provider by name
     */
    public AiProvider getProvider(String name) {
        return providers.get(name.toLowerCase());
    }
}
