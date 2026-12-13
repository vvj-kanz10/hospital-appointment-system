package com.hospital.backend.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public class AdminDtos {

    public record DoctorRequest(@NotBlank String name, @Min(0) int experience,
                                @NotNull Long hospitalId, @NotNull Long departmentId) {}

    public record SlotRequest(@NotNull Long doctorId, @NotNull LocalDate date,
                              @NotNull LocalTime startTime, @NotNull LocalTime endTime) {}

    public record StaffSlot(Long id, LocalTime startTime, boolean blocked, boolean past,
                            String patient) {}
}