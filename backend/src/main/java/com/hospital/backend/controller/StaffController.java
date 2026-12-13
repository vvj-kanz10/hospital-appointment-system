package com.hospital.backend.controller;

import com.hospital.backend.dto.AdminDtos.StaffSlot;
import com.hospital.backend.service.StaffService;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

// Everything under /api/admin needs the ADMIN role (see SecurityConfig)
@RestController
@RequestMapping("/api/admin")
public class StaffController {

    private final StaffService staff;

    public StaffController(StaffService staff) {
        this.staff = staff;
    }

    @GetMapping("/doctors/{id}/slots")
    public List<StaffSlot> day(@PathVariable Long id,
                               @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return staff.day(id, date);
    }

    @PutMapping("/slots/{id}")
    public void setSlot(@PathVariable Long id, @RequestParam boolean blocked) {
        staff.setSlot(id, blocked);
    }

    @PutMapping("/doctors/{id}/day")
    public void setDay(@PathVariable Long id,
                       @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date,
                       @RequestParam boolean blocked) {
        staff.setDay(id, date, blocked);
    }
}
