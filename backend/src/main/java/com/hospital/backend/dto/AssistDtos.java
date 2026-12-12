package com.hospital.backend.dto;

import com.hospital.backend.dto.BrowseDtos.HospitalResult;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.util.List;

public class AssistDtos {

    public record AssistRequest(@NotBlank @Size(max = 500) String problem,
                                String city, Double lat, Double lng) {}

    public record AssistResponse(Long departmentId, String department, boolean emergency,
                                 boolean fallback, List<HospitalResult> hospitals) {}
}