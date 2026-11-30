package com.coopbank.onboarding.fayda.esignet.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record SelfOnboardResponse(
        Long customerId,
        String fullName,
        String phoneNumber,
        String email,
        String nationalId,
        String accountNumber,
        String accountType,
        BigDecimal availableBalance,
        String debitCardNumberMasked,
        String debitCardExpiry,
        String debitCardCvv,
        String kycStatus,
        LocalDateTime createdAt,
        String message
) {}
