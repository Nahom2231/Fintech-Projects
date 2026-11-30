package com.coopbank.onboarding.fayda.esignet.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotBlank;

@JsonIgnoreProperties(ignoreUnknown = true)
public record EsignetUserInfo(
        @NotBlank(message = "Fayda subject identifier is required")
        String sub,
        @JsonProperty("fan_number")
        String fanNumber,
        @NotBlank(message = "Fayda date of birth is required")
        String birthdate,
        EsignetAddress address,
        @NotBlank(message = "Fayda gender is required")
        String gender,
        @NotBlank(message = "Fayda nationality is required")
        String nationality,
        @NotBlank(message = "Fayda legal name is required")
        String name,
        @NotBlank(message = "Fayda phone number is required")
        @JsonProperty("phone_number")
        String phoneNumber,
        @NotBlank(message = "Fayda portrait is required")
        String picture
) {}
