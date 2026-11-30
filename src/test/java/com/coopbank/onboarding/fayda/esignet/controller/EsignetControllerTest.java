package com.coopbank.onboarding.fayda.esignet.controller;

import com.coopbank.onboarding.fayda.esignet.dto.EsignetCallbackRequest;
import com.coopbank.onboarding.fayda.esignet.dto.EsignetSessionState;
import com.coopbank.onboarding.fayda.esignet.service.EsignetService;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;
import static org.mockito.Mockito.verifyNoInteractions;

class EsignetControllerTest {

    @Test
    void callbackRejectsRequestsWithoutTheConfiguredSecret() {
        EsignetService service = mock(EsignetService.class);
        EsignetController controller = new EsignetController(service);
        ReflectionTestUtils.setField(controller, "callbackSecret", "c".repeat(32));

        var response = controller.handleCallback(
                new EsignetCallbackRequest(null, "pending-order"),
                null
        );

        assertEquals(401, response.getStatusCode().value());
        verifyNoInteractions(service);
    }

    @Test
    void callbackFailsClosedWhenTheSecretIsNotConfiguredStronglyEnough() {
        EsignetService service = mock(EsignetService.class);
        EsignetController controller = new EsignetController(service);
        ReflectionTestUtils.setField(controller, "callbackSecret", "short");

        var response = controller.handleCallback(
                new EsignetCallbackRequest(null, "pending-order"),
                "short"
        );

        assertEquals(503, response.getStatusCode().value());
        verifyNoInteractions(service);
    }

    @Test
    void callbackAcceptsTheConfiguredSharedSecretHeader() {
        EsignetService service = mock(EsignetService.class);
        EsignetController controller = new EsignetController(service);
        String secret = "c".repeat(32);
        EsignetCallbackRequest request = new EsignetCallbackRequest(null, "pending-order");
        EsignetSessionState state = new EsignetSessionState(
                "pending-order",
                "AUTHENTICATED",
                null,
                LocalDateTime.now(),
                LocalDateTime.now()
        );
        ReflectionTestUtils.setField(controller, "callbackSecret", secret);
        when(service.handleCallback(request)).thenReturn(state);

        var response = controller.handleCallback(request, secret);

        assertEquals(200, response.getStatusCode().value());
        verify(service).handleCallback(request);
    }
}
