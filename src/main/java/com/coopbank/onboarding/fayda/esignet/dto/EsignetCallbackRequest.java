package com.coopbank.onboarding.fayda.esignet.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonProperty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.Valid;

@JsonIgnoreProperties(ignoreUnknown = true)
public record EsignetCallbackRequest(
        @NotNull(message = "user_info object is required")
        @Valid
        @JsonProperty("user_info")
        EsignetUserInfo userInfo,

        @JsonProperty("order_id")
        String orderId
) {}
