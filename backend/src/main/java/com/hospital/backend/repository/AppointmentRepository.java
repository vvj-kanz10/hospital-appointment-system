package com.hospital.backend.repository;

import java.time.LocalDate;
import java.util.Optional;

import com.hospital.backend.model.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    List<Appointment> findByUserIdOrderByIdDesc(Long userId);
    Optional<Appointment> findByActiveSlotId(Long slotId);
    List<Appointment> findByStatusAndSlot_DateBetween(Appointment.Status status,
                                                     LocalDate from, LocalDate to);
}