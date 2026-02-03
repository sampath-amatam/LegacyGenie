package com.legacygenie.model;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;

@Data
public class LoginRequest {

    @NotBlank(message = "Host is required")
    private String host;

    private int port = 443;

    @NotBlank(message = "Username is required")
    private String user;

    @NotBlank(message = "Password is required")
    private String password;

    private boolean rejectUnauthorized = true;
}
