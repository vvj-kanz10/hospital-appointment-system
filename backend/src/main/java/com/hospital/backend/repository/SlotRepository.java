package com.hospital.backend.repository;

import com.hospital.backend.model.Slot;
import org.springframework.data.jpa.repository.JpaRepository;
import java.time.LocalDate;
import java.util.List;

public interface SlotRepository extends JpaRepository<Slot, Long> {
    boolean existsByDoctorIdAndDate(Long doctorId, LocalDate date);
    List<Slot> findByDoctorIdAndStatusAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(
            Long doctorId, Slot.Status status, LocalDate from);
}
