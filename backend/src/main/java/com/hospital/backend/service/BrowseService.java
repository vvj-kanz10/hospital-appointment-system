package com.hospital.backend.service;

import com.hospital.backend.dto.BrowseDtos.*;
import com.hospital.backend.model.*;
import com.hospital.backend.repository.*;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.Comparator;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class BrowseService {

    private final DepartmentRepository departments;
    private final DoctorRepository doctors;
    private final SlotRepository slots;

    public BrowseService(DepartmentRepository departments, DoctorRepository doctors,
                         SlotRepository slots) {
        this.departments = departments;
        this.doctors = doctors;
        this.slots = slots;
    }

    public List<Department> departments() {
        return departments.findAll();
    }

    public List<HospitalResult> hospitals(Long departmentId, String city, Double lat, Double lng) {
        List<Doctor> matching = departmentId == null
                ? doctors.findAll()
                : doctors.findByDepartmentId(departmentId);

        return matching.stream()
                .collect(Collectors.groupingBy(d -> d.getHospital().getId()))
                .values().stream()
                .map(list -> {
                    Hospital h = list.get(0).getHospital();
                    return new HospitalResult(h.getId(), h.getName(), h.getCity(), h.getLocality(),
                            h.getAddress(), distanceKm(lat, lng, h), list.size());
                })
                .filter(h -> city == null || city.isBlank() || h.city().equalsIgnoreCase(city.trim()))
                .sorted(Comparator
                        .comparing(HospitalResult::distanceKm,
                                Comparator.nullsLast(Comparator.<Double>naturalOrder()))
                        .thenComparing(HospitalResult::name))
                .toList();
    }

    public List<DoctorResult> doctors(Long hospitalId, Long departmentId) {
        List<Doctor> list = departmentId == null
                ? doctors.findByHospitalId(hospitalId)
                : doctors.findByHospitalIdAndDepartmentId(hospitalId, departmentId);

        return list.stream()
                .map(d -> new DoctorResult(d.getId(), d.getName(), d.getExperience(),
                        d.getDepartment().getName()))
                .toList();
    }

    public List<SlotResult> freeSlots(Long doctorId) {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now();

        return slots.findByDoctorIdAndStatusAndDateGreaterThanEqualOrderByDateAscStartTimeAsc(
                        doctorId, Slot.Status.FREE, today)
                .stream()
                .filter(s -> !s.isBlocked())
                .filter(s -> s.getDate().isAfter(today) || s.getStartTime().isAfter(now))
                .map(s -> new SlotResult(s.getId(), s.getDate(), s.getStartTime(), s.getEndTime()))
                .toList();
    }

    // Straight-line distance between two points on Earth (haversine formula)
    private Double distanceKm(Double lat, Double lng, Hospital h) {
        if (lat == null || lng == null || h.getLatitude() == null || h.getLongitude() == null) {
            return null;
        }
        double dLat = Math.toRadians(h.getLatitude() - lat);
        double dLng = Math.toRadians(h.getLongitude() - lng);
        double a = Math.pow(Math.sin(dLat / 2), 2)
                + Math.cos(Math.toRadians(lat)) * Math.cos(Math.toRadians(h.getLatitude()))
                * Math.pow(Math.sin(dLng / 2), 2);
        double km = 6371 * 2 * Math.asin(Math.sqrt(a));
        return Math.round(km * 10) / 10.0;
    }
}