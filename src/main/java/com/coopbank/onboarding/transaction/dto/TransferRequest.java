package com.coopbank.onboarding.transaction.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Positive;
import java.math.BigDecimal;

public record TransferRequest(

        @NotBlank(message = "Source account number is required")
        @Pattern(regexp = "^\\d+$", message = "Source account number must contain digits only")
        String sourceAccount,

        @NotBlank(message = "Destination account number is required")
        @Pattern(regexp = "^\\d+$", message = "Destination account number must contain digits only")
        String destinationAccount,

        @NotNull(message = "Transfer amount is required")
        @Positive(message = "Transfer amount must be greater than zero")
        BigDecimal amount

) {
}