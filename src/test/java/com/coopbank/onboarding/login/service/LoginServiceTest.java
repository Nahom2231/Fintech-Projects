package com.coopbank.onboarding.login.service;

import com.coopbank.onboarding.challenge.service.ChallengeService;
import com.coopbank.onboarding.fraud.dto.LoginAssessmentRequest;
import com.coopbank.onboarding.fraud.entity.RiskLevel;
import com.coopbank.onboarding.fraud.service.FraudService;
import com.coopbank.onboarding.fraud.service.FraudService.FraudAssessmentResponse;
import com.coopbank.onboarding.fraud.service.FraudService.FraudDecision;
import com.coopbank.onboarding.login.dto.LoginRequest;
import com.coopbank.onboarding.login.dto.LoginResponse;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.customer.repository.CustomerRepository;
import com.coopbank.onboarding.security.jwt.JwtService;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LoginServiceTest {

    @Mock
    private CustomerRepository customerRepository;

    @Mock
    private FraudService fraudService;

    @Mock
    private ChallengeService challengeService;

    @Mock
    private JwtService jwtService;

    @InjectMocks
    private LoginService loginService;

    @Test
    void reviewDecisionCreatesChallengeAndRequiresVerification() {
        LoginRequest request = new LoginRequest("5550100", "device-1", "192.0.2.1");

        when(customerRepository.findByPhoneNumber(request.phoneNumber()))
                .thenReturn(Optional.of(new Customer()));

        when(fraudService.assessLoginRisk(
                new LoginAssessmentRequest(
                        request.phoneNumber(),
                        request.deviceId(),
                        request.ipAddress()
                )
        )).thenReturn(new FraudAssessmentResponse(
                40,
                RiskLevel.MEDIUM,
                FraudDecision.REVIEW,
                List.of()
        ));

        LoginResponse response = loginService.login(request);

        assertEquals("CHALLENGE_REQUIRED", response.status());
        assertEquals(request.phoneNumber(), response.challengePhoneNumber());
        verify(challengeService).createChallenge(request.phoneNumber());
    }

    @Test
    void approvedPhoneLoginStillRequiresAnOtpChallenge() {
        LoginRequest request = new LoginRequest("5550100", "device-1", "192.0.2.1");
        Customer customer = new Customer();
        customer.setPhoneNumber(request.phoneNumber());
        when(customerRepository.findByPhoneNumber(request.phoneNumber()))
                .thenReturn(Optional.of(customer));
        when(fraudService.assessLoginRisk(
                new LoginAssessmentRequest(request.phoneNumber(), request.deviceId(), request.ipAddress())
        )).thenReturn(new FraudAssessmentResponse(
                0,
                RiskLevel.LOW,
                FraudDecision.APPROVE,
                List.of()
        ));

        LoginResponse response = loginService.login(request);

        assertEquals("CHALLENGE_REQUIRED", response.status());
        verify(challengeService).createChallenge(request.phoneNumber());
    }

    @Test
    void emailAndFanLoginFindsTheCustomerAndGrantsDirectAccess() {
        String phoneNumber = "+251912345678";
        String fanNumber = "1234567890123456";
        LoginRequest request = new LoginRequest(
                null,
                "device-1",
                "192.0.2.1",
                "CUSTOMER@example.com",
                fanNumber
        );
        Customer customer = new Customer();
        customer.setPhoneNumber(phoneNumber);
        customer.setNationalId(fanNumber);
        when(customerRepository.findByEmailIgnoreCase("CUSTOMER@example.com"))
                .thenReturn(Optional.of(customer));
        when(fraudService.assessLoginRisk(
                new LoginAssessmentRequest(phoneNumber, request.deviceId(), request.ipAddress())
        )).thenReturn(new FraudAssessmentResponse(
                0,
                RiskLevel.LOW,
                FraudDecision.APPROVE,
                List.of()
        ));
        when(jwtService.generateAccessToken(phoneNumber)).thenReturn("mock-access-token");
        when(jwtService.generateRefreshToken(phoneNumber)).thenReturn("mock-refresh-token");

        LoginResponse response = loginService.login(request);

        assertEquals("SUCCESS", response.status());
        assertEquals("mock-access-token", response.accessToken());
        assertEquals(phoneNumber, response.challengePhoneNumber());
    }

    @Test
    void emailAndFanLoginDoesNotStartChallengeForMismatchedFan() {
        LoginRequest request = new LoginRequest(
                null,
                "device-1",
                "192.0.2.1",
                "customer@example.com",
                "1234567890123456"
        );
        Customer customer = new Customer();
        customer.setNationalId("6543210987654321");
        when(customerRepository.findByEmailIgnoreCase(request.email()))
                .thenReturn(Optional.of(customer));

        LoginResponse response = loginService.login(request);

        assertEquals("CUSTOMER_NOT_FOUND", response.status());
    }
}
