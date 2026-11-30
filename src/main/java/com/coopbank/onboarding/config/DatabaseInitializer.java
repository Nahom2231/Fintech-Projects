package com.coopbank.onboarding.config;

import com.coopbank.onboarding.account.entity.Account;
import com.coopbank.onboarding.account.entity.AccountStatus;
import com.coopbank.onboarding.account.entity.AccountType;
import com.coopbank.onboarding.account.repository.AccountRepository;
import com.coopbank.onboarding.customer.entity.Customer;
import com.coopbank.onboarding.customer.entity.CustomerStatus;
import com.coopbank.onboarding.customer.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;

@Component
@RequiredArgsConstructor
@Slf4j
public class DatabaseInitializer implements CommandLineRunner {

    private final CustomerRepository customerRepository;
    private final AccountRepository accountRepository;

    @Override
    public void run(String... args) {
        log.info("Checking database initialization for Coop Digital Bank customers...");

        // Seed 1: Nahom Befekadu Wondimu
        seedCustomerIfAbsent(
                "Nahom Befekadu Wondimu",
                "Nahom0462@gmail.com",
                "0941211607",
                "5718419520179129",
                "1001002345",
                AccountType.SAVINGS,
                new BigDecimal("45250.00")
        );

        // Seed 2: Abebe Kebede Gudeta
        seedCustomerIfAbsent(
                "Abebe Kebede Gudeta",
                "abebe.kebede@gmail.com",
                "0912345678",
                "1029384756102938",
                "1003001122",
                AccountType.SAVINGS,
                new BigDecimal("1500.00")
        );

        // Seed 3: Ebise Abeya Mosissa
        seedCustomerIfAbsent(
                "Ebise Abeya Mosissa",
                "ebise.abeya@coopbank.et",
                "0921348458",
                "2838073817925392",
                "1004009988",
                AccountType.SAVINGS,
                new BigDecimal("88000.00")
        );

        log.info("Database initialization completed. Active customers seeded.");
    }

    private void seedCustomerIfAbsent(
            String fullName,
            String email,
            String phoneNumber,
            String nationalId,
            String defaultAccountNumber,
            AccountType accountType,
            BigDecimal initialBalance
    ) {
        Optional<Customer> existing = customerRepository.findByPhoneNumber(phoneNumber);
        if (existing.isEmpty()) existing = customerRepository.findByEmailIgnoreCase(email);
        if (existing.isEmpty()) existing = customerRepository.findByNationalId(nationalId);

        if (existing.isPresent()) {
            Customer cust = existing.get();
            if (cust.getFullName() != null && (cust.getFullName().contains("0462") || cust.getFullName().equalsIgnoreCase("Nahom0462"))) {
                cust.setFullName(fullName);
                customerRepository.save(cust);
                log.info("Corrected legal name for customer [{}]: {}", email, fullName);
            }
        } else {
            Customer customer = customerRepository.save(
                    Customer.builder()
                            .fullName(fullName)
                            .email(email)
                            .phoneNumber(phoneNumber)
                            .nationalId(nationalId)
                            .status(CustomerStatus.VERIFIED)
                            .createdAt(LocalDateTime.now().minusDays(15))
                            .build()
            );

            accountRepository.save(
                    Account.builder()
                            .accountNumber(defaultAccountNumber)
                            .accountType(accountType)
                            .status(AccountStatus.ACTIVE)
                            .availableBalance(initialBalance)
                            .ledgerBalance(initialBalance)
                            .customer(customer)
                            .createdAt(LocalDateTime.now().minusDays(15))
                            .build()
            );

            log.info("Seeded customer: {} [{}] with account {}", fullName, email, defaultAccountNumber);
        }
    }
}
