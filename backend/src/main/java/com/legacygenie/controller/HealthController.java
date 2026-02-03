package com.legacygenie.controller;

import com.legacygenie.ai.AiProviderFactory;
import com.legacygenie.config.AiProviderConfig;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class HealthController {

    private final AiProviderConfig aiProviderConfig;

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> health() {
        return ResponseEntity.ok(Map.of(
                "status", "UP",
                "service", "LegacyGenie Backend",
                "aiProvider", aiProviderConfig.getProvider()
        ));
    }
}
