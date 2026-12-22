package com.novahamo.certiflow.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record AuthDtos() {

    public record LoginRequest(
            @NotBlank(message = "Username is required")
            @Size(max = 80)
            String username,

            @NotBlank(message = "Password is required")
            @Size(max = 128)
            String password
    ) {}

    public record ChangePasswordRequest(
            @NotBlank(message = "Current password is required")
            @Size(max = 128)
            String currentPassword,

            @NotBlank(message = "New password is required")
            @Size(min = 6, max = 128, message = "New password must be at least 6 characters")
            String newPassword
    ) {}

    public record AuthUserResponse(
            Long id,
            String username,
            String fullName,
            String email,
            String role
    ) {}

    public record LoginResponse(
            AuthUserResponse user,
            String expiresAt
    ) {}
}
