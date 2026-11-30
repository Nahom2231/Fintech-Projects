package com.coopbank.onboarding.login.service;

import com.coopbank.onboarding.customer.repository.CustomerRepository;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.fraud.dto.LoginAssessmentRequest;
import com.coopbank.onboarding.fraud.service.FraudService;
import com.coopbank.onboarding.fraud.service.FraudService.FraudDecision;
import com.coopbank.onboarding.fraud.service.FraudService.FraudAssessmentResponse;
import com.coopbank.onboarding.challenge.service.ChallengeService;
import com.coopbank.onboarding.exception.VerificationException;
import com.coopbank.onboarding.login.dto.LoginRequest;
import com.coopbank.onboarding.login.dto.LoginResponse;
import com.coopbank.onboarding.login.dto.RefreshTokenRequest;
import com.coopbank.onboarding.login.dto.RefreshTokenResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import com.coopbank.onboarding.security.jwt.JwtService;

import java.util.Optional;

@Service
@RequiredArgsConstructor
public class LoginService {

    private final CustomerRepository customerRepository;
    private final FraudService fraudService;
    private final ChallengeService challengeService;
    private final JwtService jwtService;

    public LoginResponse login(
            LoginRequest request
    ) {
        boolean phoneLogin = request.phoneNumber() != null && !request.phoneNumber().isBlank();
        boolean emailFanLogin = request.email() != null && !request.email().isBlank()
                && request.fanNumber() != null && !request.fanNumber().isBlank();
        if (phoneLogin == emailFanLogin) {
            return new LoginResponse("CUSTOMER_NOT_FOUND", null, null, null);
        }

        Optional<Customer> matchingCustomer;
        if (phoneLogin) {
            matchingCustomer = customerRepository.findByPhoneNumber(request.phoneNumber().trim());
        } else {
            String fanNumber = normalizeFanNumber(request.fanNumber());
            if (fanNumber.length() != 16) {
                return new LoginResponse("CUSTOMER_NOT_FOUND", null, null, null);
            }
            String email = request.email().trim();
            matchingCustomer = customerRepository.findByEmailIgnoreCase(email)
                    .filter(customer -> fanNumber.equals(normalizeFanNumber(customer.getNationalId())));
            if (matchingCustomer.isEmpty()) {
                matchingCustomer = customerRepository.findByNationalId(fanNumber)
                        .filter(customer -> customer.getEmail() != null && customer.getEmail().equalsIgnoreCase(email));
            }
        }

        if (matchingCustomer.isEmpty()) {
            return new LoginResponse("CUSTOMER_NOT_FOUND", null, null, null);
        }
        Customer customer = matchingCustomer.get();
        String phoneNumber = phoneLogin ? request.phoneNumber().trim() : customer.getPhoneNumber();

        LoginAssessmentRequest assessmentRequest =
                new LoginAssessmentRequest(
                        phoneNumber,
                        request.deviceId(),
                        request.ipAddress()
                );

        FraudAssessmentResponse assessment =
                fraudService.assessLoginRisk(
                        assessmentRequest
                );

        if (assessment.decision() == FraudDecision.REJECT) {
            return new LoginResponse(
                    "BLOCKED",
                    null,
                    null,
                    null
            );
        }

        // Email + 16-digit Fayda FAN direct authentication to grant access to dashboard
        if (emailFanLogin) {
            String accessToken = jwtService.generateAccessToken(phoneNumber);
            String refreshToken = jwtService.generateRefreshToken(phoneNumber);
            return new LoginResponse(
                    "SUCCESS",
                    accessToken,
                    refreshToken,
                    phoneNumber
            );
        }

        challengeService.createChallenge(phoneNumber);
        return new LoginResponse(
                "CHALLENGE_REQUIRED",
                null,
                null,
                phoneNumber
        );
    }

    private String normalizeFanNumber(String fanNumber) {
        return fanNumber == null ? "" : fanNumber.replaceAll("[^0-9]", "");
    }

    public RefreshTokenResponse refreshAccessToken(
        RefreshTokenRequest request
       ) {

        try{

    String phoneNumber =
            jwtService.extractPhoneNumber(
                    request.refreshToken()
            );

    String accessToken =
            jwtService.generateAccessToken(
                    phoneNumber
            );

    return new RefreshTokenResponse(
            accessToken
    );
} catch (Exception ex) {

        throw new VerificationException(
                "Invalid refresh token"
        );
    }
       
    }
}
