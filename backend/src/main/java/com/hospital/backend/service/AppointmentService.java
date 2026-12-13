package com.hospital.backend.service;

import com.hospital.backend.mail.Mailer;
import com.hospital.backend.dto.AppointmentDtos.*;
import com.hospital.backend.model.*;
import com.hospital.backend.repository.*;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class AppointmentService {

    private final AppointmentRepository appointments;
    private final SlotRepository slots;
    private final UserRepository users;
    private final Mailer mailer;

    public AppointmentService(AppointmentRepository appointments, SlotRepository slots,
                              UserRepository users, Mailer mailer) {
        this.mailer = mailer;
        this.appointments = appointments;
        this.slots = slots;
        this.users = users;
    }

    @Transactional
    public AppointmentResult book(String email, BookRequest request) {
        User user = findUser(email);
        Slot slot = slots.findForUpdate(request.slotId())
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "Slot not found"));

        if (slot.getStatus() != Slot.Status.FREE) {
            throw error(HttpStatus.CONFLICT, "Slot is already booked");
        }
        if (slot.isBlocked()) {
            throw error(HttpStatus.CONFLICT, "Doctor is not available at this time");
        }
        if (LocalDateTime.of(slot.getDate(), slot.getStartTime()).isBefore(LocalDateTime.now())) {
            throw error(HttpStatus.BAD_REQUEST, "Slot time has passed");
        }

        try {
            int token = (int) slots.countByDoctorIdAndDateAndStartTimeBefore(
                    slot.getDoctor().getId(), slot.getDate(), slot.getStartTime()) + 1;
            Appointment saved = appointments.saveAndFlush(
                    new Appointment(user, slot, request.problemText(), token));
            slot.setStatus(Slot.Status.BOOKED);
            mailer.booked(saved);
            return toResult(saved);
        } catch (DataIntegrityViolationException e) {
            throw error(HttpStatus.CONFLICT, "Slot is already booked");
        }
    }

    @Transactional(readOnly = true)
    public List<AppointmentResult> mine(String email) {
        return appointments.findByUserIdOrderByIdDesc(findUser(email).getId())
                .stream().map(this::toResult).toList();
    }

    @Transactional
    public AppointmentResult cancel(String email, Long id) {
        Long userId = findUser(email).getId();
        Appointment appointment = appointments.findById(id)
                .filter(a -> a.getUser().getId().equals(userId))
                .orElseThrow(() -> error(HttpStatus.NOT_FOUND, "Appointment not found"));

        if (appointment.getStatus() == Appointment.Status.CANCELLED) {
            throw error(HttpStatus.CONFLICT, "Already cancelled");
        }
        appointment.cancel();
        appointment.getSlot().setStatus(Slot.Status.FREE);
        mailer.cancelled(appointment);
        return toResult(appointment);
    }

    private User findUser(String email) {
        return users.findByEmail(email)
                .orElseThrow(() -> error(HttpStatus.UNAUTHORIZED, "User not found"));
    }

    private AppointmentResult toResult(Appointment a) {
        Slot slot = a.getSlot();
        Doctor doctor = slot.getDoctor();
        return new AppointmentResult(a.getId(), a.getStatus().name(), doctor.getName(),
                doctor.getDepartment().getName(), doctor.getHospital().getName(),
                slot.getDate(), slot.getStartTime(), a.getProblemText(), a.getTokenNumber(),
                a.isCancelledByHospital());
    }

    private ResponseStatusException error(HttpStatus status, String message) {
        return new ResponseStatusException(status, message);
    }
}