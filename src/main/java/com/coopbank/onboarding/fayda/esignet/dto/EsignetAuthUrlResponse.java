package com.coopbank.onboarding.fayda.esignet.dto;

public record EsignetAuthUrlResponse(
        String orderId,
        String authUrl,
        String redirectUri
) {}
