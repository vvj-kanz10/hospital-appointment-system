package com.hospital.backend.config;

import com.hospital.backend.model.Hospital;
import com.hospital.backend.model.User;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.annotation.Order;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

// Runs after DataSeeder, so the hospitals already exist
@Component
@Order(2)
public class AdminSeeder implements CommandLineRunner {

    private final UserRepository users;
    private final HospitalRepository hospitals;
    private final PasswordEncoder encoder;
    private final String password;

    public AdminSeeder(UserRepository users, HospitalRepository hospitals, PasswordEncoder encoder,
                       @Value("${app.admin.password}") String password) {
        this.users = users;
        this.hospitals = hospitals;
        this.encoder = encoder;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        create("Admin", "admin@hospital.local", null);

        for (Hospital h : hospitals.findAll()) {
            // "Pink City Demo Hospital" becomes admin@pinkcity.demo
            String domain = h.getName()
                    .replaceAll(" Demo (Hospital|Clinic)$", "")
                    .replaceAll("[^A-Za-z0-9]", "")
                    .toLowerCase();
            create(h.getName() + " Staff", "admin@" + domain + ".demo", h);
        }
    }

    private void create(String name, String email, Hospital hospital) {
        if (users.existsByEmail(email)) return;

        User admin = new User();
        admin.setName(name);
        admin.setEmail(email);
        admin.setPassword(encoder.encode(password));
        admin.setRole(User.Role.ADMIN);
        admin.setHospital(hospital);
        users.save(admin);
    }
}
