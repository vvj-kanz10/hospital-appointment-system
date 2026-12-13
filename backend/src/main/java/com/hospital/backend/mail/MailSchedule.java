package com.hospital.backend.mail;

import com.hospital.backend.model.Appointment;
import com.hospital.backend.model.Slot;
import com.hospital.backend.repository.AppointmentRepository;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;

// Reminder and after-visit emails
@Component
public class MailSchedule {

    private final AppointmentRepository appointments;
    private final Mailer mailer;

    public MailSchedule(AppointmentRepository appointments, Mailer mailer) {
        this.appointments = appointments;
        this.mailer = mailer;
    }

    // Checks a minute after startup, then every 15 minutes
    @Scheduled(initialDelay = 60_000, fixedDelay = 15 * 60_000)
    @Transactional
    public void check() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();

        for (Appointment a : appointments.findByStatusAndSlot_DateBetween(
                Appointment.Status.BOOKED, today.minusDays(1), today.plusDays(1))) {
            Slot slot = a.getSlot();
            LocalDateTime start = LocalDateTime.of(slot.getDate(), slot.getStartTime());
            LocalDateTime end = LocalDateTime.of(slot.getDate(), slot.getEndTime());

            // Reminder: within 24 hours of the start
            if (!a.isReminderSent() && start.isAfter(now) && start.isBefore(now.plusHours(24))) {
                mailer.reminder(a);
                a.markReminderSent();
            }
            if (!a.isFollowUpSent() && end.isBefore(now)) {
                mailer.followUp(a);
                a.markFollowUpSent();
            }
        }
    }
}
