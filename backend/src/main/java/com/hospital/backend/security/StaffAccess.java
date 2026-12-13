package com.hospital.backend.security;

import com.hospital.backend.model.User;
import com.hospital.backend.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ResponseStatusException;

// Stops one hospital's staff from changing another hospital's data
@Component
public class StaffAccess {

    private final UserRepository users;

    public StaffAccess(UserRepository users) {
        this.users = users;
    }

    public void check(Long hospitalId) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User user = users.findByEmail(email).orElseThrow(this::denied);
        if (user.getHospital() != null && !user.getHospital().getId().equals(hospitalId)) {
            throw denied();
        }
    }

    private ResponseStatusException denied() {
        return new ResponseStatusException(HttpStatus.FORBIDDEN, "You can only manage your own hospital");
    }
}
