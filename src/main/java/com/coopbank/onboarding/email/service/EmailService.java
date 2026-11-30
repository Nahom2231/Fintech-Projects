package com.coopbank.onboarding.email.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String fromEmail;

    public boolean sendOtpEmail(String toEmail, String subject, String otpCode) {
        if (toEmail == null || toEmail.trim().isEmpty()) {
            log.warn("Cannot send email: recipient email address is empty.");
            return false;
        }

        if (mailSender == null) {
            log.warn("JavaMailSender is not initialized. Please verify spring.mail configuration.");
            return false;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            if (fromEmail != null && !fromEmail.trim().isEmpty()) {
                message.setFrom(fromEmail.trim());
            }
            message.setTo(toEmail.trim());
            message.setSubject(subject);
            message.setText("Dear Customer,\n\n"
                    + "Your Coop Digital Bank single-use security passcode is:\n\n"
                    + "   " + otpCode + "\n\n"
                    + "This verification passcode is valid for 5 minutes.\n"
                    + "For your security, never share this passcode with anyone.\n\n"
                    + "Warm regards,\n"
                    + "Cooperative Bank of Oromia");

            mailSender.send(message);
            log.info("Successfully dispatched OTP email to: {}", toEmail);
            return true;
        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", toEmail, e.getMessage(), e);
            return false;
        }
    }
}
