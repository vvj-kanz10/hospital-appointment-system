package com.hospital.backend.config;

import com.hospital.backend.model.*;
import com.hospital.backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Component
@EnableScheduling
@Order(1)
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
        seedHospitalsAndDoctors();
        addSlotsForNextWeek();
    }

    // Runs just after midnight so there are always 7 days of slots
    @Scheduled(cron = "0 5 0 * * *")
    public void addNewDay() {
        addSlotsForNextWeek();
    }

    private void seedHospitalsAndDoctors() {
        Department general = department("General Medicine");
        Department cardio = department("Cardiology");
        Department ortho = department("Orthopaedics");
        Department derma = department("Dermatology");
        Department ent = department("ENT");
        Department paed = department("Paediatrics");
        Department neuro = department("Neurology");
        Department gyn = department("Gynaecology");

        // Kerala
        Hospital h1 = hospital("Lakeview Demo Hospital", "Kochi", "Edappally", 10.0261, 76.3125);
        if (h1 != null) {
            doctor("Dr. Anil Kumar", 14, h1, general);
            doctor("Dr. Meera Nair", 11, h1, cardio);
            doctor("Dr. Joseph Mathew", 9, h1, ortho);
            doctor("Dr. Fathima Rahman", 7, h1, derma);
        }

        Hospital h2 = hospital("Harbour Demo Clinic", "Kochi", "Kadavanthra", 9.9667, 76.2990);
        if (h2 != null) {
            doctor("Dr. Suresh Menon", 16, h2, ent);
            doctor("Dr. Divya Thomas", 8, h2, paed);
            doctor("Dr. Rahul Varma", 12, h2, neuro);
            doctor("Dr. Lakshmi Pillai", 10, h2, gyn);
        }

        Hospital h3 = hospital("Riverside Demo Hospital", "Kottayam", "Nagampadam", 9.5970, 76.5300);
        if (h3 != null) {
            doctor("Dr. Thomas Kurian", 18, h3, general);
            doctor("Dr. Neethu George", 6, h3, ortho);
            doctor("Dr. Vinod Krishnan", 13, h3, ent);
            doctor("Dr. Asha Jacob", 9, h3, neuro);
        }

        Hospital h4 = hospital("Greenfield Demo Hospital", "Thrissur", "Swaraj Round", 10.5270, 76.2140);
        if (h4 != null) {
            doctor("Dr. Ramesh Iyer", 20, h4, cardio);
            doctor("Dr. Sneha Paul", 5, h4, derma);
            doctor("Dr. Ajith Balan", 11, h4, paed);
            doctor("Dr. Reshma Das", 8, h4, gyn);
        }

        // North India
        Hospital h5 = hospital("Capital Demo Hospital", "Delhi", "Karol Bagh", 28.6519, 77.1909);
        if (h5 != null) {
            doctor("Dr. Amit Sharma", 15, h5, general);
            doctor("Dr. Priya Malhotra", 12, h5, cardio);
            doctor("Dr. Rohit Khanna", 10, h5, ortho);
            doctor("Dr. Neha Kapoor", 7, h5, derma);
        }

        Hospital h6 = hospital("Pink City Demo Hospital", "Jaipur", "Malviya Nagar", 26.8549, 75.8243);
        if (h6 != null) {
            doctor("Dr. Vikram Singh Rathore", 17, h6, neuro);
            doctor("Dr. Anjali Gupta", 9, h6, gyn);
            doctor("Dr. Manish Agarwal", 11, h6, ent);
            doctor("Dr. Pooja Jain", 6, h6, paed);
        }

        Hospital h7 = hospital("Gomti Demo Hospital", "Lucknow", "Gomti Nagar", 26.8496, 80.9910);
        if (h7 != null) {
            doctor("Dr. Alok Mishra", 19, h7, general);
            doctor("Dr. Shalini Verma", 13, h7, cardio);
            doctor("Dr. Imran Siddiqui", 8, h7, ortho);
            doctor("Dr. Kavita Srivastava", 10, h7, paed);
        }

        Hospital h8 = hospital("Shivalik Demo Clinic", "Chandigarh", "Sector 17", 30.7398, 76.7827);
        if (h8 != null) {
            doctor("Dr. Harpreet Kaur", 12, h8, derma);
            doctor("Dr. Gurpreet Singh", 14, h8, ent);
            doctor("Dr. Simran Bedi", 7, h8, gyn);
            doctor("Dr. Rajesh Thakur", 16, h8, neuro);
        }
    }

    public synchronized void addSlotsForNextWeek() {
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
        if (hospitals.findAll().stream().anyMatch(h -> h.getName().equals(name))) {
            return null; // already in the database
        }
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
        return departments.findAll().stream()
                .filter(d -> d.getName().equals(name))
                .findFirst()
                .orElseGet(() -> {
                    Department d = new Department();
                    d.setName(name);
                    return departments.save(d);
                });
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