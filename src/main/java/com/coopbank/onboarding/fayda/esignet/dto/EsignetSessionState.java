package com.coopbank.onboarding.fayda.esignet.dto;

import java.time.LocalDateTime;

public record EsignetSessionState(
        String orderId,
        String status, // PENDING, AUTHENTICATED, EXPIRED
        EsignetUserInfo userInfo,
        LocalDateTime createdAt,
        LocalDateTime authenticatedAt
) {}
