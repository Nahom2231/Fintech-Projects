package com.coopbank.onboarding.fayda.service;

import com.coopbank.onboarding.fayda.dto.FaydaVerificationRequest;
import com.coopbank.onboarding.fayda.dto.FaydaVerificationResponse;
import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNull;

class FaydaServiceTest {

    private final FaydaService faydaService = new FaydaService();

    @Test
    void directFanLookupCannotReturnAFabricatedVerifiedProfile() {
        FaydaVerificationResponse response = faydaService.verifyFan(
                new FaydaVerificationRequest("1234567890123456", "Test User", "0912345678")
        );

        assertFalse(response.verified());
        assertEquals("ESIGNET_REQUIRED", response.status());
        assertNull(response.picture());
    }
}
