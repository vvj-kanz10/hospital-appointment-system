package com.hospital.backend.config;

import com.hospital.backend.model.*;
import com.hospital.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
public class DataSeeder implements CommandLineRunner {

    private final HospitalRepository hospitals;
    private final DepartmentRepository departments;
    private final DoctorRepository doctors;
    private final SlotRepository slots;

    public DataSeeder(HospitalRepository hospitals, DepartmentRepository departments,
                      DoctorRepository doctors, SlotRepository slots) {
        this.hospitals = hospitals;
        this.departments = departments;
        this.doctors = doctors;
        this.slots = slots;
    }

    @Override
    public void run(String... args) {
        if (hospitals.count() == 0) {
            seedHospitalsAndDoctors();
        }
        addSlotsForNextWeek();
    }

    private void seedHospitalsAndDoctors() {
        Hospital h1 = hospital("Lakeview Demo Hospital", "Kochi", "Edappally", 10.0261, 76.3125);
        Hospital h2 = hospital("Harbour Demo Clinic", "Kochi", "Kadavanthra", 9.9667, 76.2990);
        Hospital h3 = hospital("Riverside Demo Hospital", "Kottayam", "Nagampadam", 9.5970, 76.5300);
        Hospital h4 = hospital("Greenfield Demo Hospital", "Thrissur", "Swaraj Round", 10.5270, 76.2140);

        Department general = department("General Medicine");
        Department cardio = department("Cardiology");
        Department ortho = department("Orthopaedics");
        Department derma = department("Dermatology");
        Department ent = department("ENT");
        Department paed = department("Paediatrics");
        Department neuro = department("Neurology");
        Department gyn = department("Gynaecology");

        doctor("Dr. Anil Kumar", 14, h1, general);
        doctor("Dr. Meera Nair", 11, h1, cardio);
        doctor("Dr. Joseph Mathew", 9, h1, ortho);
        doctor("Dr. Fathima Rahman", 7, h1, derma);

        doctor("Dr. Suresh Menon", 16, h2, ent);
        doctor("Dr. Divya Thomas", 8, h2, paed);
        doctor("Dr. Rahul Varma", 12, h2, neuro);
        doctor("Dr. Lakshmi Pillai", 10, h2, gyn);

        doctor("Dr. Thomas Kurian", 18, h3, general);
        doctor("Dr. Neethu George", 6, h3, ortho);
        doctor("Dr. Vinod Krishnan", 13, h3, ent);
        doctor("Dr. Asha Jacob", 9, h3, neuro);

        doctor("Dr. Ramesh Iyer", 20, h4, cardio);
        doctor("Dr. Sneha Paul", 5, h4, derma);
        doctor("Dr. Ajith Balan", 11, h4, paed);
        doctor("Dr. Reshma Das", 8, h4, gyn);
    }

    private void addSlotsForNextWeek() {
        List<LocalTime> times = List.of(
                LocalTime.of(9, 0), LocalTime.of(9, 30), LocalTime.of(10, 0),
                LocalTime.of(10, 30), LocalTime.of(17, 0), LocalTime.of(17, 30));

        List<Slot> newSlots = new ArrayList<>();
        for (Doctor doctor : doctors.findAll()) {
            for (int day = 0; day < 7; day++) {
                LocalDate date = LocalDate.now().plusDays(day);
                if (slots.existsByDoctorIdAndDate(doctor.getId(), date)) continue;

                for (LocalTime time : times) {
                    Slot slot = new Slot();
                    slot.setDoctor(doctor);
                    slot.setDate(date);
                    slot.setStartTime(time);
                    slot.setEndTime(time.plusMinutes(30));
                    newSlots.add(slot);
                }
            }
        }
        slots.saveAll(newSlots);
    }

    private Hospital hospital(String name, String city, String locality, double lat, double lon) {
        Hospital h = new Hospital();
        h.setName(name);
        h.setCity(city);
        h.setLocality(locality);
        h.setAddress(locality + ", " + city);
        h.setLatitude(lat);
        h.setLongitude(lon);
        return hospitals.save(h);
    }

    private Department department(String name) {
        Department d = new Department();
        d.setName(name);
        return departments.save(d);
    }

    private void doctor(String name, int experience, Hospital hospital, Department department) {
        Doctor d = new Doctor();
        d.setName(name);
        d.setExperience(experience);
        d.setHospital(hospital);
        d.setDepartment(department);
        doctors.save(d);
    }
}