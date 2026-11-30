package com.coopbank.onboarding.fayda.dto;

import jakarta.validation.constraints.NotBlank;

public record FaydaVerificationRequest(
        @NotBlank(message = "Fayda Access Number (FAN) is required")
        String fanNumber,

        String fullName,

        String phoneNumber
) {
}
