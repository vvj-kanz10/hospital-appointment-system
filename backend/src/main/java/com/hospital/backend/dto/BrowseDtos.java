package com.hospital.backend.dto;

import java.time.LocalDate;
import java.time.LocalTime;

public class BrowseDtos {

    public record HospitalResult(Long id, String name, String city, String locality,
                                 String address, Double distanceKm, int doctorCount) {}

    public record DoctorResult(Long id, String name, int experience, String department) {}

    public record SlotResult(Long id, LocalDate date, LocalTime startTime, LocalTime endTime) {}
}