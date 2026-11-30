package com.coopbank.onboarding.fayda.esignet.dto;

import com.coopbank.onboarding.account.entity.AccountType;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;

public record SelfOnboardRequest(
        @NotBlank(message = "Fayda eSignet orderId is required")
        String orderId,

        @NotBlank(message = "Full name is required")
        String fullName,

        @NotBlank(message = "Email is required")
        @Email(message = "A valid email address is required")
        String email,

        @NotBlank(message = "Phone number is required")
        String phoneNumber,

        @NotBlank(message = "Fayda FAN is required")
        String fanNumber,

        AccountType accountType,

        String preferredBranch,

        String customerNotes
) {}
