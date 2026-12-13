package com.hospital.backend.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;
import java.time.LocalTime;

public class AppointmentDtos {

    public record BookRequest(@NotNull Long slotId, @Size(max = 1000) String problemText) {}

    public record AppointmentResult(Long id, String status, String doctor, String department,
                                    String hospital, LocalDate date, LocalTime startTime,
                                    String problemText, Integer tokenNumber,
                                    boolean cancelledByHospital) {}
}