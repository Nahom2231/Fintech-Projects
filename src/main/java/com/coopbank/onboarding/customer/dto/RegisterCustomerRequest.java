package com.coopbank.onboarding.customer.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;

public record RegisterCustomerRequest(

        @NotBlank(message = "Full name is required")
        String fullName,

        @NotBlank(message = "Phone number is required")
        String phoneNumber,

        @NotBlank(message = "Email is required")
        String email,

        @NotBlank(message = "Fayda Access Number (FAN) is required")
        @Pattern(
                regexp = "^(\\d{16}|(\\d{4}[ -]){3}\\d{4}|(FAN[- ]?)?\\d{16})$",
                message = "Fayda Registration Number (FAN) must be a 16-digit number"
        )
        String nationalId

) {
}