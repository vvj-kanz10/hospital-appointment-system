package com.hospital.backend.controller;

import com.hospital.backend.dto.AppointmentDtos.*;
import com.hospital.backend.service.AppointmentService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/appointments")
public class AppointmentController {

    private final AppointmentService service;

    public AppointmentController(AppointmentService service) {
        this.service = service;
    }

    @PostMapping
    public AppointmentResult book(Authentication auth, @Valid @RequestBody BookRequest request) {
        return service.book(auth.getName(), request);
    }

    @GetMapping
    public List<AppointmentResult> mine(Authentication auth) {
        return service.mine(auth.getName());
    }

    @PutMapping("/{id}/cancel")
    public AppointmentResult cancel(Authentication auth, @PathVariable Long id) {
        return service.cancel(auth.getName(), id);
    }
}