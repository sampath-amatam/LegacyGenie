package com.legacygenie.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.legacygenie.model.LoginRequest;
import com.legacygenie.model.UserSession;
import io.netty.handler.ssl.SslContext;
import io.netty.handler.ssl.SslContextBuilder;
import io.netty.handler.ssl.util.InsecureTrustManagerFactory;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.http.client.reactive.ReactorClientHttpConnector;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;
import reactor.netty.http.client.HttpClient;

import javax.net.ssl.SSLException;
import java.util.Base64;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final SessionService sessionService;
    private final ObjectMapper objectMapper;
    private final WebClient.Builder webClientBuilder;

    /**
     * Authenticate with mainframe and create session
     */
    public UserSession authenticate(LoginRequest request) throws AuthenticationException {
        log.info("Attempting authentication for user: {} on host: {}", request.getUser(), request.getHost());

        try {
            // Get Zowe token from z/OSMF
            String zoweToken = getZoweToken(request);

            // Create and return session
            return sessionService.createSession(
                    request.getUser(),
                    request.getPassword(),
                    request.getHost(),
                    request.getPort(),
                    zoweToken,
                    request.isRejectUnauthorized()
            );

        } catch (WebClientResponseException.Unauthorized e) {
            log.warn("Authentication failed for user: {}", request.getUser());
            throw new AuthenticationException("Invalid username or password");
        } catch (SSLException e) {
            log.error("SSL error connecting to mainframe", e);
            throw new AuthenticationException("SSL certificate error: " + e.getMessage());
        } catch (Exception e) {
            log.error("Authentication error", e);
            throw new AuthenticationException("Failed to connect to mainframe: " + e.getMessage());
        }
    }

    private String getZoweToken(LoginRequest request) throws SSLException {
        String baseUrl = "https://" + request.getHost() + ":" + request.getPort();

        WebClient client;

        if (!request.isRejectUnauthorized()) {
            // Skip SSL verification
            SslContext sslContext = SslContextBuilder.forClient()
                    .trustManager(InsecureTrustManagerFactory.INSTANCE)
                    .build();

            HttpClient httpClient = HttpClient.create()
                    .secure(spec -> spec.sslContext(sslContext));

            client = WebClient.builder()
                    .clientConnector(new ReactorClientHttpConnector(httpClient))
                    .baseUrl(baseUrl)
                    .build();
        } else {
            client = webClientBuilder
                    .baseUrl(baseUrl)
                    .build();
        }

        // Create basic auth header
        String auth = request.getUser() + ":" + request.getPassword();
        String encodedAuth = Base64.getEncoder().encodeToString(auth.getBytes());

        // Call z/OSMF to get token
        String response = client.post()
                .uri("/zosmf/services/authenticate")
                .header("Authorization", "Basic " + encodedAuth)
                .contentType(MediaType.APPLICATION_JSON)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        // For MVP, we'll use the basic auth directly
        // In production, parse the JWT token from response
        // Return the encoded credentials as a simple token
        return encodedAuth;
    }

    public static class AuthenticationException extends Exception {
        public AuthenticationException(String message) {
            super(message);
        }
    }
}
