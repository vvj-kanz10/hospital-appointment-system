package com.hospital.backend.controller;

import com.hospital.backend.dto.AdminDtos.*;
import com.hospital.backend.dto.BrowseDtos.*;
import com.hospital.backend.model.*;
import com.hospital.backend.repository.*;
import jakarta.validation.Valid;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DoctorRepository doctors;
    private final HospitalRepository hospitals;
    private final DepartmentRepository departments;
    private final SlotRepository slots;

    public AdminController(DoctorRepository doctors, HospitalRepository hospitals,
                           DepartmentRepository departments, SlotRepository slots) {
        this.doctors = doctors;
        this.hospitals = hospitals;
        this.departments = departments;
        this.slots = slots;
    }

    @PostMapping("/doctors")
    public DoctorResult addDoctor(@Valid @RequestBody DoctorRequest request) {
        Doctor doctor = new Doctor();
        doctor.setName(request.name().trim());
        doctor.setExperience(request.experience());
        doctor.setHospital(hospitals.findById(request.hospitalId())
                .orElseThrow(() -> notFound("Hospital not found")));
        doctor.setDepartment(departments.findById(request.departmentId())
                .orElseThrow(() -> notFound("Department not found")));
        doctors.save(doctor);

        return new DoctorResult(doctor.getId(), doctor.getName(), doctor.getExperience(),
                doctor.getDepartment().getName());
    }

    @PostMapping("/slots")
    public SlotResult addSlot(@Valid @RequestBody SlotRequest request) {
        if (!request.endTime().isAfter(request.startTime())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "End time must be after start time");
        }
        if (LocalDateTime.of(request.date(), request.startTime()).isBefore(LocalDateTime.now())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Slot cannot be in the past");
        }

        Slot slot = new Slot();
        slot.setDoctor(doctors.findById(request.doctorId())
                .orElseThrow(() -> notFound("Doctor not found")));
        slot.setDate(request.date());
        slot.setStartTime(request.startTime());
        slot.setEndTime(request.endTime());

        try {
            slots.saveAndFlush(slot);
        } catch (DataIntegrityViolationException e) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Slot already exists");
        }
        return new SlotResult(slot.getId(), slot.getDate(), slot.getStartTime(), slot.getEndTime());
    }

    private ResponseStatusException notFound(String message) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, message);
    }
}