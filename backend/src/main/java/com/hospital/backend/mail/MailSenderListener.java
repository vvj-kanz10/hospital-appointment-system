package com.hospital.backend.mail;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.scheduling.annotation.EnableAsync;
import org.springframework.transaction.event.TransactionalEventListener;

@Component
@EnableAsync
public class MailSenderListener {

    private static final Logger log = LoggerFactory.getLogger(MailSenderListener.class);

    private final JavaMailSender sender;
    private final String from;

    public MailSenderListener(JavaMailSender sender,
                              @Value("${spring.mail.username:}") String from) {
        this.sender = sender;
        this.from = from;
    }

    // Runs after the booking is saved, in the background, so the user never waits for Gmail
    @Async
    @TransactionalEventListener(fallbackExecution = true)
    public void deliver(Mail mail) {
        // Demo staff addresses are not real inboxes
        if (from.isBlank() || mail.to().endsWith(".demo") || mail.to().endsWith(".local")) return;

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setFrom(from);
            message.setTo(mail.to());
            message.setSubject(mail.subject());
            message.setText(mail.body());
            sender.send(message);
        } catch (Exception e) {
            // A failed email must never break a booking
            log.warn("Could not send '{}': {}", mail.subject(), e.getMessage());
        }
    }
}
