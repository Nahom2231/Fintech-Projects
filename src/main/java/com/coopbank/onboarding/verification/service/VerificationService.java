package com.coopbank.onboarding.verification.service;

import com.coopbank.onboarding.verification.dto.RequestOtpDto;
import com.coopbank.onboarding.verification.entity.VerificationRequest;
import com.coopbank.onboarding.verification.entity.VerificationStatus;
import com.coopbank.onboarding.verification.repository.VerificationRequestRepository;
import com.coopbank.onboarding.sms.service.SmsService;
import com.coopbank.onboarding.email.service.EmailService;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.customer.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import com.coopbank.onboarding.verification.dto.VerifyOtpDto;
import com.coopbank.onboarding.exception.VerificationException;
import com.coopbank.onboarding.exception.ResourceNotFoundException;
import java.time.LocalDateTime;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.concurrent.ThreadLocalRandom;


@Service
@RequiredArgsConstructor
public class VerificationService {

    private final VerificationRequestRepository repository;
    private final CustomerRepository customerRepository;
    private final SmsService smsService;
    private final EmailService emailService;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    private void validateOtpRequestLimit(String phoneNumber) {
        LocalDateTime fiveMinutesAgo =
                LocalDateTime.now().minusMinutes(5);

        List<VerificationRequest> requests =
                repository.findByPhoneNumberAndCreatedAtAfter(
                        phoneNumber,
                        fiveMinutesAgo
                );

        if (requests.size() >= 3) {
            throw new VerificationException(
                    "Too many OTP requests. Please try again later."
            );
        }
    }

    public void requestOtp(RequestOtpDto request) {
        validateOtpRequestLimit(request.phoneNumber());

        String otp =
                String.valueOf(
                        ThreadLocalRandom.current()
                                .nextInt(100000, 1000000)
                );

        VerificationRequest verificationRequest =
                VerificationRequest.builder()
                        .phoneNumber(request.phoneNumber())
                        .otpCode(otp)
                        .status(VerificationStatus.PENDING)
                        .createdAt(LocalDateTime.now())
                        .expiresAt(LocalDateTime.now().plusMinutes(5))
                        .build();

        repository.save(verificationRequest);

        // 1. Dispatch Email OTP to registered customer or provided onboarding email
        String targetEmail = request.email();
        if (targetEmail == null || targetEmail.trim().isEmpty()) {
            targetEmail = customerRepository.findByPhoneNumber(request.phoneNumber())
                    .map(Customer::getEmail)
                    .orElse(null);
        }

        if (targetEmail != null && !targetEmail.trim().isEmpty()) {
            emailService.sendOtpEmail(targetEmail, "Coop Digital Bank - Verification Code", otp);
        }

        // 2. Dispatch SMS (if configured)
        String message = "Your Coop Digital Bank verification code is " + otp + ". Valid for 5 minutes. Do not share.";
        smsService.sendSms(request.phoneNumber(), message);

    }

    public String verifyOtp(
        VerifyOtpDto request
) {

    VerificationRequest verificationRequest =
            repository
                    .findFirstByPhoneNumberOrderByCreatedAtDesc(
                            request.phoneNumber()
                    )
                    .orElseThrow(
                            () -> new ResourceNotFoundException(
                                    "Verification request not found"
                            )
                    );

    if (
            verificationRequest.getStatus()
                    == VerificationStatus.VERIFIED
    ) {
        if (verificationRequest.getOtpCode().equals(request.otp())) {
            return "Phone number verified successfully";
        }
        throw new VerificationException(
                "OTP already verified"
        );
    }

    if (
            LocalDateTime.now()
                    .isAfter(
                            verificationRequest.getExpiresAt()
                    )
    ) {

        verificationRequest.setStatus(
                VerificationStatus.EXPIRED
        );

        repository.save(
                verificationRequest
        );

        throw new VerificationException("OTP expired");
    }

    if (
            !verificationRequest.getOtpCode()
                    .equals(
                            request.otp()
                    )
    ) {

        throw new VerificationException(
                "Invalid OTP"
        );
    }

    verificationRequest.setStatus(
            VerificationStatus.VERIFIED
    );

    verificationRequest.setVerifiedAt(
            LocalDateTime.now()
    );

    repository.save(
            verificationRequest
    );

    return "Phone number verified successfully";
}
    public void sendEmailOtp(String toEmail, String otpCode) {
        emailService.sendOtpEmail(toEmail, "Coop Digital Bank - Verification Code", otpCode);
    }
}
