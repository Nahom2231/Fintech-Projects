package com.coopbank.onboarding.fayda.esignet.service;

import com.coopbank.onboarding.account.entity.AccountType;
import com.coopbank.onboarding.account.repository.AccountRepository;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.customer.repository.CustomerRepository;
import com.coopbank.onboarding.exception.VerificationException;
import com.coopbank.onboarding.fayda.esignet.dto.EsignetCallbackRequest;
import com.coopbank.onboarding.fayda.esignet.dto.EsignetSessionState;
import com.coopbank.onboarding.fayda.esignet.dto.EsignetUserInfo;
import com.coopbank.onboarding.fayda.esignet.dto.SelfOnboardRequest;
import com.coopbank.onboarding.verification.repository.VerificationRequestRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class EsignetServiceTest {

    private static final String ORDER_ID = "test-order";
    private static final String VERIFIED_FAN = "1234567890123456";

    private final CustomerRepository customerRepository = mock(CustomerRepository.class);
    private final AccountRepository accountRepository = mock(AccountRepository.class);
    private final VerificationRequestRepository verificationRepository =
            mock(VerificationRequestRepository.class);

    @Test
    void mapsTheExplicitFanNumberClaimFromTheProviderCallback() throws Exception {
        String callback = """
                {
                  "user_info": {
                    "sub": "provider-subject-id",
                    "fan_number": "%s",
                    "birthdate": "1994/07/24",
                    "gender": "Female",
                    "nationality": "Ethiopian",
                    "name": "Test Customer",
                    "phone_number": "+251912345678",
                    "picture": "verified-portrait"
                  },
                  "order_id": "test-order"
                }
                """.formatted(VERIFIED_FAN);

        var request = new ObjectMapper().readValue(callback, EsignetCallbackRequest.class);

        assertEquals(VERIFIED_FAN, request.userInfo().fanNumber());
    }

    @Test
    void doesNotCompleteOnboardingWhenFaydaDoesNotReturnAFanClaim() {
        EsignetService service = authenticatedService(userInfo(null));

        VerificationException exception = assertThrows(
                VerificationException.class,
                () -> service.completeSelfOnboarding(request(VERIFIED_FAN))
        );

        assertEquals("Fayda eSignet did not provide a verified 16-digit FAN.", exception.getMessage());
        verifyNoInteractions(customerRepository, accountRepository, verificationRepository);
    }

    @Test
    void rejectsAUserEnteredNameThatDoesNotMatchTheFaydaClaim() {
        EsignetService service = authenticatedService(userInfo(VERIFIED_FAN));
        SelfOnboardRequest request = new SelfOnboardRequest(
                ORDER_ID,
                "Different Customer",
                "customer@example.com",
                "0912345678",
                VERIFIED_FAN,
                AccountType.SAVINGS,
                null,
                null
        );

        VerificationException exception = assertThrows(
                VerificationException.class,
                () -> service.completeSelfOnboarding(request)
        );

        assertEquals(
                "The name you entered does not match the name verified by Fayda.",
                exception.getMessage()
        );
        verifyNoInteractions(customerRepository, accountRepository, verificationRepository);
    }

    @Test
    void rejectsAUserEnteredPhoneThatDoesNotMatchTheFaydaClaim() {
        EsignetService service = authenticatedService(userInfo(VERIFIED_FAN));
        SelfOnboardRequest request = new SelfOnboardRequest(
                ORDER_ID,
                "Test Customer",
                "customer@example.com",
                "0911111111",
                VERIFIED_FAN,
                AccountType.SAVINGS,
                null,
                null
        );

        VerificationException exception = assertThrows(
                VerificationException.class,
                () -> service.completeSelfOnboarding(request)
        );

        assertEquals(
                "The entered phone number does not match the phone number verified by Fayda.",
                exception.getMessage()
        );
        verifyNoInteractions(customerRepository, accountRepository, verificationRepository);
    }

    @Test
    void rejectsAUserEnteredFanThatDoesNotMatchTheFaydaClaim() {
        EsignetService service = authenticatedService(userInfo(VERIFIED_FAN));

        VerificationException exception = assertThrows(
                VerificationException.class,
                () -> service.completeSelfOnboarding(request("6543210987654321"))
        );

        assertEquals("The entered FAN does not match the FAN verified by Fayda.", exception.getMessage());
        verifyNoInteractions(customerRepository, accountRepository, verificationRepository);
    }

    @Test
    void storesTheFaydaVerifiedFanAsTheCustomerNationalId() {
        EsignetService service = authenticatedService(userInfo(VERIFIED_FAN));
        when(customerRepository.findByPhoneNumber("+251912345678")).thenReturn(Optional.empty());
        when(customerRepository.findByNationalId(VERIFIED_FAN)).thenReturn(Optional.empty());
        when(customerRepository.save(any(Customer.class)))
                .thenAnswer(invocation -> invocation.getArgument(0));

        var response = service.completeSelfOnboarding(request(VERIFIED_FAN));

        assertEquals(VERIFIED_FAN, response.nationalId());
        verify(customerRepository).save(any(Customer.class));
        verify(accountRepository).save(any());
    }

    private EsignetService authenticatedService(EsignetUserInfo userInfo) {
        EsignetService service = new EsignetService(
                customerRepository,
                accountRepository,
                verificationRepository,
                new ObjectMapper()
        );
        @SuppressWarnings("unchecked")
        Map<String, EsignetSessionState> sessionStore =
                (Map<String, EsignetSessionState>) ReflectionTestUtils.getField(service, "sessionStore");
        sessionStore.put(
                ORDER_ID,
                new EsignetSessionState(ORDER_ID, "PENDING", null, LocalDateTime.now(), null)
        );
        service.handleCallback(new EsignetCallbackRequest(userInfo, ORDER_ID));
        return service;
    }

    private EsignetUserInfo userInfo(String fanNumber) {
        return new EsignetUserInfo(
                "provider-subject-id",
                fanNumber,
                "1994/07/24",
                null,
                "Female",
                "Ethiopian",
                "Test Customer",
                "+251912345678",
                "verified-portrait"
        );
    }

    private SelfOnboardRequest request(String fanNumber) {
        return new SelfOnboardRequest(
                ORDER_ID,
                "Test Customer",
                "customer@example.com",
                "0912345678",
                fanNumber,
                AccountType.SAVINGS,
                null,
                null
        );
    }
}
