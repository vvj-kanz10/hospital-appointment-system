package com.hospital.backend.service;

import com.hospital.backend.mail.Mailer;
import com.hospital.backend.dto.AuthDtos.*;
import com.hospital.backend.model.User;
import com.hospital.backend.repository.UserRepository;
import com.hospital.backend.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository users;
    private final PasswordEncoder encoder;
    private final JwtService jwt;
    private final Mailer mailer;

    public AuthService(UserRepository users, PasswordEncoder encoder, JwtService jwt,
                       Mailer mailer) {
        this.mailer = mailer;
        this.users = users;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    public AuthResponse register(RegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (email.endsWith(".demo")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "This email domain is for hospital staff");
        }
        if (users.existsByEmail(email)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Email already registered");
        }
        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(encoder.encode(request.password()));
        users.save(user);
        mailer.welcome(user);
        return respond(user);
    }

    public AuthResponse login(LoginRequest request) {
        User user = users.findByEmail(request.email().trim().toLowerCase())
                .filter(u -> encoder.matches(request.password(), u.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED, "Wrong email or password"));
        return respond(user);
    }

    private AuthResponse respond(User user) {
        return new AuthResponse(jwt.createToken(user.getEmail()), user.getName(),
                user.getEmail(), user.getRole().name(),
                user.getHospital() == null ? null : user.getHospital().getId());
    }
}