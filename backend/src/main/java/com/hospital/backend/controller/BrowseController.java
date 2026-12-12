package com.hospital.backend.controller;

import com.hospital.backend.dto.BrowseDtos.*;
import com.hospital.backend.model.Department;
import com.hospital.backend.service.BrowseService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class BrowseController {

    private final BrowseService browse;

    public BrowseController(BrowseService browse) {
        this.browse = browse;
    }

    @GetMapping("/departments")
    public List<Department> departments() {
        return browse.departments();
    }

    @GetMapping("/hospitals")
    public List<HospitalResult> hospitals(@RequestParam(required = false) Long departmentId,
                                          @RequestParam(required = false) String city,
                                          @RequestParam(required = false) Double lat,
                                          @RequestParam(required = false) Double lng) {
        return browse.hospitals(departmentId, city, lat, lng);
    }

    @GetMapping("/hospitals/{id}/doctors")
    public List<DoctorResult> doctors(@PathVariable Long id,
                                      @RequestParam(required = false) Long departmentId) {
        return browse.doctors(id, departmentId);
    }

    @GetMapping("/doctors/{id}/slots")
    public List<SlotResult> slots(@PathVariable Long id) {
        return browse.freeSlots(id);
    }
}