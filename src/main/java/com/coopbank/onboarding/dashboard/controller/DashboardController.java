package com.coopbank.onboarding.dashboard.controller;

import com.coopbank.onboarding.dashboard.dto.DashboardSummaryResponse;
import com.coopbank.onboarding.dashboard.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;

    @GetMapping("/summary")
    public DashboardSummaryResponse getSummary(
            @RequestParam(required = false) Long customerId
    ) {
        if (customerId != null) {
            return dashboardService.getSummary(customerId);
        }
        return dashboardService.getSummary();
    }
}
