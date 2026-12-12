package com.hospital.backend.controller;

import com.hospital.backend.dto.AssistDtos.*;
import com.hospital.backend.service.AssistService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/assist")
public class AssistController {

    private final AssistService service;

    public AssistController(AssistService service) {
        this.service = service;
    }

    @PostMapping
    public AssistResponse assist(@Valid @RequestBody AssistRequest request) {
        return service.assist(request);
    }
}