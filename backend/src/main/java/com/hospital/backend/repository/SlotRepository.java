package com.hospital.backend.repository;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

import com.hospital.backend.model.Slot;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public interface SlotRepository extends JpaRepository<Slot, Long> {
    List<Slot> findByDoctorIdAndStatusAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(
            Long doctorId, Slot.Status status, LocalDate from);

    // Locks the row, so booking and blocking the same slot can't happen at once
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Slot s where s.id = :id")
    Optional<Slot> findForUpdate(@Param("id") Long id);

    List<Slot> findByDoctorIdAndDateOrderByStartTimeAsc(Long doctorId, LocalDate date);

    boolean existsByDoctorIdAndDate(Long doctorId, LocalDate date);

    long countByDoctorIdAndDateAndStartTimeBefore(Long doctorId, LocalDate date, LocalTime startTime);
}