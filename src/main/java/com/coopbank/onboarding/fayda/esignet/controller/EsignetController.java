package com.coopbank.onboarding.fayda.esignet.controller;

import com.coopbank.onboarding.fayda.esignet.dto.*;
import com.coopbank.onboarding.fayda.esignet.service.EsignetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.util.Map;

@RestController
@RequestMapping("/api/fayda/esignet")
@RequiredArgsConstructor
@Slf4j
public class EsignetController {

    private final EsignetService esignetService;

    @Value("${FAYDA_ESIGNET_CALLBACK_SECRET:}")
    private String callbackSecret;

    /**
     * Step 1: Generates the official Fayda eSignet authentication URL
     * GET /api/v1/esignet/get-auth-url?redirect_uri={REDIRECT_URL}&service_key={SERVICE_KEY}&orderId={ORDER_ID}
     */
    @GetMapping("/get-auth-url")
    public ResponseEntity<EsignetAuthUrlResponse> getAuthUrl(
            @RequestParam(value = "redirect_uri", required = false) String redirectUri,
            @RequestParam(value = "orderId", required = false) String orderId,
            @RequestParam(value = "fullName", required = false) String fullName,
            @RequestParam(value = "phoneNumber", required = false) String phoneNumber,
            @RequestParam(value = "fanNumber", required = false) String fanNumber,
            @RequestParam(value = "email", required = false) String email
    ) {
        EsignetAuthUrlResponse response = esignetService.getAuthUrl(redirectUri, orderId, fullName, phoneNumber, fanNumber, email);
        return ResponseEntity.ok(response);
    }

    /**
     * Step 2: Callback endpoint invoked once customer completes biometric Fayda eSignet authentication
     * POST /api/fayda/esignet/callback
     */
    @PostMapping("/callback")
    public ResponseEntity<Map<String, Object>> handleCallback(
            @Valid @RequestBody EsignetCallbackRequest request,
            @RequestHeader(value = "X-Fayda-Callback-Secret", required = false) String suppliedSecret
    ) {
        byte[] expectedSecret = callbackSecret == null
                ? new byte[0]
                : callbackSecret.getBytes(StandardCharsets.UTF_8);
        if (expectedSecret.length < 32) {
            return ResponseEntity.status(HttpStatus.SERVICE_UNAVAILABLE).body(Map.of(
                    "status", "ERROR",
                    "message", "Fayda callback authentication is not configured."
            ));
        }
        if (suppliedSecret == null || !MessageDigest.isEqual(
                expectedSecret,
                suppliedSecret.getBytes(StandardCharsets.UTF_8)
        )) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of(
                    "status", "ERROR",
                    "message", "Fayda callback authentication failed."
            ));
        }

        log.info("Received Fayda eSignet callback for orderId: {}", request.orderId());
        EsignetSessionState state = esignetService.handleCallback(request);
        return ResponseEntity.ok(Map.of(
                "status", "SUCCESS",
                "message", "Fayda eSignet authentication callback processed successfully",
                "orderId", state.orderId(),
                "citizenName", state.userInfo() != null ? state.userInfo().name() : "N/A"
        ));
    }

    /**
     * Step 3: Check session status by orderId
     */
    @GetMapping("/session/{orderId}")
    public ResponseEntity<EsignetSessionState> getSessionState(@PathVariable String orderId) {
        return ResponseEntity.ok(esignetService.getSession(orderId));
    }
}
