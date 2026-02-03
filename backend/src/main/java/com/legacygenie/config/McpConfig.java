package com.legacygenie.config;

import lombok.Data;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Configuration;

@Data
@Configuration
@ConfigurationProperties(prefix = "legacygenie.mcp")
public class McpConfig {

    private String serverUrl = "http://localhost:3000";
    private int timeoutSeconds = 60;
}
