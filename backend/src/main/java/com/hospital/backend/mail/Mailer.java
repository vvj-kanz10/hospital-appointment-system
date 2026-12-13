package com.hospital.backend.mail;

import com.hospital.backend.model.Appointment;
import com.hospital.backend.model.Slot;
import com.hospital.backend.model.User;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.stereotype.Component;

import java.time.format.DateTimeFormatter;
import java.util.Locale;

// The wording of every email the app sends
@Component
public class Mailer {

    private static final DateTimeFormatter DATE =
            DateTimeFormatter.ofPattern("EEE, d MMM yyyy", Locale.ENGLISH);
    private static final DateTimeFormatter TIME =
            DateTimeFormatter.ofPattern("h:mm a", Locale.ENGLISH);

    private final ApplicationEventPublisher events;

    public Mailer(ApplicationEventPublisher events) {
        this.events = events;
    }

    public void welcome(User user) {
        send(user, "Welcome to DocBridge",
                "Your account is ready. You can now search for hospitals and book appointments.");
    }

    public void booked(Appointment a) {
        send(a.getUser(), "Appointment booked",
                "Your appointment is confirmed.\n\n" + details(a));
    }

    public void cancelled(Appointment a) {
        send(a.getUser(), "Appointment cancelled",
                "You cancelled this appointment.\n\n" + details(a));
    }

    public void cancelledByHospital(Appointment a) {
        send(a.getUser(), "Your appointment was cancelled by the hospital",
                "Sorry, the doctor is not available at this time, so the hospital cancelled it.\n\n"
                        + details(a) + "\n\nPlease log in to DocBridge and book another time.");
    }

    public void reminder(Appointment a) {
        send(a.getUser(), "Reminder: your appointment is coming up",
                "A reminder about your appointment.\n\n" + details(a)
                        + "\n\nIf you can't make it, please cancel so someone else can use the slot.");
    }

    public void followUp(Appointment a) {
        send(a.getUser(), "After your appointment",
                "The time for this appointment has passed.\n\n" + details(a)
                        + "\n\nWe hope it went well. You can book a follow-up on DocBridge any time.");
    }

    // The patient's problem description is left out on purpose: it is private
    private String details(Appointment a) {
        Slot slot = a.getSlot();
        return "Doctor: " + slot.getDoctor().getName()
                + "\nDepartment: " + slot.getDoctor().getDepartment().getName()
                + "\nHospital: " + slot.getDoctor().getHospital().getName()
                + "\nWhen: " + slot.getDate().format(DATE) + " at " + slot.getStartTime().format(TIME)
                + (a.getTokenNumber() == null ? "" : "\nToken: " + a.getTokenNumber());
    }

    private void send(User user, String subject, String text) {
        String body = "Hi " + user.getName() + ",\n\n" + text
                + "\n\n- DocBridge (demo project, sample data only)";
        events.publishEvent(new Mail(user.getEmail(), subject, body));
    }
}
