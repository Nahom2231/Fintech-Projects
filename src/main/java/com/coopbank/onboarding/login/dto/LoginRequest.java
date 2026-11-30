package com.coopbank.onboarding.login.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Pattern;

public record LoginRequest(

        String phoneNumber,

        @NotBlank
        String deviceId,

        @NotBlank
        String ipAddress,

        @Email
        String email,

        @Pattern(regexp = "\\d{16}", message = "Fayda FAN must contain exactly 16 digits")
        String fanNumber

) {
        public LoginRequest(String phoneNumber, String deviceId, String ipAddress) {
                this(phoneNumber, deviceId, ipAddress, null, null);
        }
}