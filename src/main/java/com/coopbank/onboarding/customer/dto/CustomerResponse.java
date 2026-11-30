package com.coopbank.onboarding.customer.dto;

public record CustomerResponse(

        Long id,

        String fullName,

        String phoneNumber,

        String email,

        String nationalId,

        String status

) {
    public CustomerResponse(Long id, String fullName, String phoneNumber, String email, String nationalId) {
        this(id, fullName, phoneNumber, email, nationalId, "ACTIVE");
    }
}
