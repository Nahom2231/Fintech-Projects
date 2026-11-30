package com.coopbank.onboarding.sms.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Base64;

@Service
@Slf4j
public class SmsService {

    @Value("${app.sms.enabled:false}")
    private boolean smsEnabled;

    @Value("${app.sms.provider:twilio}")
    private String provider;

    @Value("${app.sms.twilio.account-sid:}")
    private String twilioAccountSid;

    @Value("${app.sms.twilio.auth-token:}")
    private String twilioAuthToken;

    @Value("${app.sms.twilio.from-number:}")
    private String twilioFromNumber;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    public void sendSms(String toPhoneNumber, String messageText) {
        log.info("DISPATCHING OTP SMS to {}: \"{}\"", toPhoneNumber, messageText);

        if (!smsEnabled) {
            log.info("Real SMS is disabled (app.sms.enabled=false). Simulated SMS stored for in-app delivery.");
            return;
        }

        try {
            if ("twilio".equalsIgnoreCase(provider) && !twilioAccountSid.isBlank()) {
                sendViaTwilio(toPhoneNumber, messageText);
            } else {
                log.warn("Real SMS is enabled, but provider credentials are not configured in application.properties.");
            }
        } catch (Exception e) {
            log.error("Failed to send real SMS to {}: {}", toPhoneNumber, e.getMessage(), e);
        }
    }

    private void sendViaTwilio(String toPhoneNumber, String messageText) throws Exception {
        // Format Ethiopian number with country code if needed (e.g. 0912345678 -> +251912345678)
        String formattedTo = formatEthiopianPhone(toPhoneNumber);

        String url = String.format("https://api.twilio.com/2010-04-01/Accounts/%s/Messages.json", twilioAccountSid);
        String formBody = "To=" + java.net.URLEncoder.encode(formattedTo, StandardCharsets.UTF_8)
                + "&From=" + java.net.URLEncoder.encode(twilioFromNumber, StandardCharsets.UTF_8)
                + "&Body=" + java.net.URLEncoder.encode(messageText, StandardCharsets.UTF_8);

        String auth = twilioAccountSid + ":" + twilioAuthToken;
        String encodedAuth = Base64.getEncoder().encodeToString(auth.getBytes(StandardCharsets.UTF_8));

        HttpRequest request = HttpRequest.newBuilder()
                .uri(URI.create(url))
                .header("Authorization", "Basic " + encodedAuth)
                .header("Content-Type", "application/x-www-form-urlencoded")
                .POST(HttpRequest.BodyPublishers.ofString(formBody))
                .build();

        HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());
        if (response.statusCode() >= 200 && response.statusCode() < 300) {
            log.info("Twilio SMS sent successfully to {}. Response: {}", formattedTo, response.body());
        } else {
            log.error("Twilio SMS failed with HTTP {}: {}", response.statusCode(), response.body());
        }
    }

    private String formatEthiopianPhone(String rawPhone) {
        if (rawPhone == null) return "";
        String clean = rawPhone.trim().replace(" ", "").replace("-", "");
        if (clean.startsWith("+251")) {
            return clean;
        } else if (clean.startsWith("251")) {
            return "+" + clean;
        } else if (clean.startsWith("09") || clean.startsWith("07")) {
            return "+251" + clean.substring(1);
        }
        return clean;
    }
}
