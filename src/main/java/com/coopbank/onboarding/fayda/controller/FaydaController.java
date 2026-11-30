package com.coopbank.onboarding.fayda.controller;

import com.coopbank.onboarding.fayda.dto.FaydaVerificationRequest;
import com.coopbank.onboarding.fayda.dto.FaydaVerificationResponse;
import com.coopbank.onboarding.fayda.service.FaydaService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/fayda")
@RequiredArgsConstructor
public class FaydaController {

    private final FaydaService faydaService;

    @PostMapping("/verify")
    public ResponseEntity<FaydaVerificationResponse> verifyFaydaId(
            @Valid @RequestBody FaydaVerificationRequest request
    ) {
        FaydaVerificationResponse response = faydaService.verifyFan(request);
        return ResponseEntity.ok(response);
    }

    @GetMapping("/lookup/{fan}")
    public ResponseEntity<FaydaVerificationResponse> lookupFan(@PathVariable String fan) {
        FaydaVerificationResponse response = faydaService.verifyFan(new FaydaVerificationRequest(fan, null, null));
        return ResponseEntity.ok(response);
    }

    @GetMapping("/status")
    public ResponseEntity<Map<String, Object>> getGatewayStatus() {
        return ResponseEntity.ok(Map.of(
                "gateway", "Fayda eSignet",
                "status", "NOT_CHECKED",
                "protocol", "Provider authorization redirect"
        ));
    }
}
