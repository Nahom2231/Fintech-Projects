package com.coopbank.onboarding.challenge.service;

import com.coopbank.onboarding.challenge.dto.VerifyChallengeRequest;
import com.coopbank.onboarding.challenge.entity.ChallengeStatus;
import com.coopbank.onboarding.challenge.entity.LoginChallenge;
import com.coopbank.onboarding.challenge.repository.LoginChallengeRepository;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.customer.entity.CustomerStatus;
import com.coopbank.onboarding.customer.repository.CustomerRepository;
import com.coopbank.onboarding.email.service.EmailService;
import com.coopbank.onboarding.exception.VerificationException;
import com.coopbank.onboarding.login.dto.AuthenticationResponse;
import com.coopbank.onboarding.security.jwt.JwtService;
import com.coopbank.onboarding.sms.service.SmsService;

import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class ChallengeService {

    private final LoginChallengeRepository repository;
    private final CustomerRepository customerRepository;
    private final JwtService jwtService;
    private final SmsService smsService;
    private final EmailService emailService;

    public void createChallenge(
            String phoneNumber
    ) {

        String otp =
                String.valueOf(
                        ThreadLocalRandom.current()
                                .nextInt(100000, 1000000)
                );

        LoginChallenge challenge =
                LoginChallenge.builder()
                        .phoneNumber(phoneNumber)
                        .otp(otp)
                        .status(ChallengeStatus.PENDING)
                        .createdAt(LocalDateTime.now())
                        .expiresAt(
                                LocalDateTime.now()
                                        .plusMinutes(5)
                        )
                        .build();

        repository.save(challenge);

        // 1. Dispatch Email OTP to customer's registered email
        customerRepository.findByPhoneNumber(phoneNumber)
                .map(Customer::getEmail)
                .ifPresent(email -> {
                    if (email != null && !email.trim().isEmpty()) {
                        emailService.sendOtpEmail(email, "Coop Digital Bank - Login Security Passcode", otp);
                    }
                });

        // 2. Dispatch SMS (if configured)
        String message = "Your Coop Digital Bank login security code is " + otp + ". Valid for 5 minutes. Do not share.";
        smsService.sendSms(phoneNumber, message);

    }

   public AuthenticationResponse verifyChallenge(
        VerifyChallengeRequest request
)
     {

        LoginChallenge challenge =
                repository
                        .findFirstByPhoneNumberOrderByCreatedAtDesc(
                                request.phoneNumber()
                        )
                        .orElseThrow(
                                () ->
                                        new VerificationException(
                                                "Challenge not found"
                                        )
                        );

        if (
                LocalDateTime.now()
                        .isAfter(
                                challenge.getExpiresAt()
                        )
        ) {

            challenge.setStatus(
                    ChallengeStatus.EXPIRED
            );

            repository.save(challenge);

            throw new VerificationException(
                    "Challenge expired"
            );
        }

        if (challenge.getStatus() != ChallengeStatus.PENDING) {
            throw new VerificationException("Challenge has already been used");
        }

        if (
                !challenge.getOtp()
                        .equals(
                                request.otp()
                        )
        ) {

            throw new VerificationException(
                    "Invalid OTP"
            );
        }

        challenge.setStatus(
        ChallengeStatus.VERIFIED
);

repository.save(challenge);

customerRepository.findByPhoneNumber(challenge.getPhoneNumber()).ifPresent(c -> {
    if (c.getStatus() == CustomerStatus.PENDING_KYC) {
        c.setStatus(CustomerStatus.VERIFIED);
        customerRepository.save(c);
    }
});

String accessToken =
        jwtService.generateAccessToken(
                challenge.getPhoneNumber()
        );

String refreshToken =
        jwtService.generateRefreshToken(
                challenge.getPhoneNumber()
        );

return new AuthenticationResponse(
        accessToken,
        refreshToken
);
    }
}
