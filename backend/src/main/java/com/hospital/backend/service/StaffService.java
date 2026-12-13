package com.hospital.backend.service;

import com.hospital.backend.mail.Mailer;
import com.hospital.backend.dto.AdminDtos.StaffSlot;
import com.hospital.backend.model.*;
import com.hospital.backend.repository.*;
import com.hospital.backend.security.StaffAccess;
import jakarta.persistence.EntityManager;
import jakarta.persistence.LockModeType;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class StaffService {

    private final SlotRepository slots;
    private final AppointmentRepository appointments;

    private final EntityManager entityManager;
    private final DoctorRepository doctors;
    private final StaffAccess access;
    private final Mailer mailer;

    public StaffService(SlotRepository slots, AppointmentRepository appointments,
                        EntityManager entityManager, DoctorRepository doctors, StaffAccess access,
                        Mailer mailer) {
        this.mailer = mailer;
        this.entityManager = entityManager;
        this.doctors = doctors;
        this.access = access;
        this.slots = slots;
        this.appointments = appointments;
    }

    @Transactional(readOnly = true)
    public List<StaffSlot> day(Long doctorId, LocalDate date) {
        checkDoctor(doctorId);
        return slots.findByDoctorIdAndDateOrderByStartTimeAsc(doctorId, date).stream()
                .map(s -> new StaffSlot(s.getId(), s.getStartTime(), s.isBlocked(), isPast(s),
                        appointments.findByActiveSlotId(s.getId())
                                .map(a -> a.getUser().getName())
                                .orElse(null)))
                .toList();
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void setSlot(Long slotId, boolean blocked) {
        Slot slot = lock(slotId);
        access.check(slot.getDoctor().getHospital().getId());
        if (isPast(slot)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Slot time has passed");
        }
        apply(slot, blocked);
    }

    // Whole day: only slots that haven't started yet are changed
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public void setDay(Long doctorId, LocalDate date, boolean blocked) {
        checkDoctor(doctorId);
        for (Slot s : slots.findByDoctorIdAndDateOrderByStartTimeAsc(doctorId, date)) {
            if (isPast(s)) continue;
            entityManager.refresh(s, LockModeType.PESSIMISTIC_WRITE);
            apply(s, blocked);
        }
    }

    private void checkDoctor(Long doctorId) {
        Doctor doctor = doctors.findById(doctorId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Doctor not found"));
        access.check(doctor.getHospital().getId());
    }

    private void apply(Slot slot, boolean blocked) {
        slot.setBlocked(blocked);
        if (blocked) {
            appointments.findByActiveSlotId(slot.getId()).ifPresent(a -> {
                a.cancelByHospital();
                mailer.cancelledByHospital(a);
                slot.setStatus(Slot.Status.FREE);
            });
        }
    }

    private Slot lock(Long id) {
        return slots.findForUpdate(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Slot not found"));
    }

    private boolean isPast(Slot s) {
        return LocalDateTime.of(s.getDate(), s.getStartTime()).isBefore(LocalDateTime.now());
    }
}
