package com.coopbank.onboarding.fayda.dto;

import lombok.Builder;

@Builder
public record FaydaVerificationResponse(
        boolean verified,
        String fanNumber,
        String status, // ACTIVE, SUSPENDED, INVALID_CHECKSUM, NOT_FOUND
        String legalFullName,
        String legalFullNameAmharic,
        String dateOfBirth,
        String gender,
        String region,
        String nationality,
        String picture,
        double nameMatchScore,
        String verificationRef,
        String failureReason
) {
}
