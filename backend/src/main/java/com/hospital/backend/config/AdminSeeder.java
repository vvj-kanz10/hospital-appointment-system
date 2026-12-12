package com.hospital.backend.config;

import com.hospital.backend.model.User;
import com.hospital.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminSeeder implements CommandLineRunner {

    private static final String EMAIL = "admin@hospital.local";

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final String password;

    public AdminSeeder(UserRepository users, PasswordEncoder encoder,
                       @Value("${app.admin.password}") String password) {
        this.users = users;
        this.encoder = encoder;
        this.password = password;
    }

    @Override
    public void run(String... args) {
        if (users.existsByEmail(EMAIL)) return;

        User admin = new User();
        admin.setName("Admin");
        admin.setEmail(EMAIL);
        admin.setPassword(encoder.encode(password));
        admin.setRole(User.Role.ADMIN);
        users.save(admin);
    }
}