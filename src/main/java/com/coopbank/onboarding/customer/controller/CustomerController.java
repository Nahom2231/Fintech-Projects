package com.coopbank.onboarding.customer.controller;

import com.coopbank.onboarding.customer.dto.CustomerResponse;
import com.coopbank.onboarding.customer.dto.RegisterCustomerRequest;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.customer.service.CustomerService;
import com.coopbank.onboarding.fayda.esignet.dto.SelfOnboardRequest;
import com.coopbank.onboarding.fayda.esignet.dto.SelfOnboardResponse;
import com.coopbank.onboarding.fayda.esignet.service.EsignetService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;
    private final EsignetService esignetService;

    @PostMapping("/self-onboard")
    public ResponseEntity<SelfOnboardResponse> selfOnboard(
            @Valid @RequestBody SelfOnboardRequest request
    ) {
        SelfOnboardResponse response = esignetService.completeSelfOnboarding(request);
        return ResponseEntity.ok(response);
    }

    @PostMapping("/register")

    public Customer registerCustomer(

            @Valid
            @RequestBody
            RegisterCustomerRequest request

    ) {

        return customerService
                .registerCustomer(
                        request
                );
    }

    @GetMapping
    public java.util.List<CustomerResponse> getAllCustomers() {
        return customerService.getAllCustomers();
    }

    @GetMapping("/{id}")
    public CustomerResponse getCustomerById(@PathVariable Long id) {
        return customerService.getCustomerById(id);
    }

    @GetMapping("/by-phone/{phoneNumber}")
    public CustomerResponse getCustomerByPhoneNumber(@PathVariable String phoneNumber) {
        return customerService.getCustomerByPhoneNumber(phoneNumber);
    }

    @PatchMapping("/{id}/status")
    public CustomerResponse updateCustomerStatus(
            @PathVariable Long id,
            @RequestParam("status") com.coopbank.onboarding.customer.entity.CustomerStatus status
    ) {
        return customerService.updateCustomerStatus(id, status);
    }
}