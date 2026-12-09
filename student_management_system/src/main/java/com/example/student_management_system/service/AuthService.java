
package com.example.student_management_system.service;

import java.util.Locale;

import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.LoginRequest;
import com.example.student_management_system.dto.LoginResponse;
import com.example.student_management_system.dto.SetupAdminRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.model.Role;
import com.example.student_management_system.model.User;
import com.example.student_management_system.repository.UserRepository;
import com.example.student_management_system.security.JwtService;

@Service
public class AuthService {

    private final UserRepository userRepository;
    private final AuthenticationManager authenticationManager;
    private final JwtService jwtService;
    private final PasswordEncoder passwordEncoder;

    public AuthService(
            UserRepository userRepository,
            AuthenticationManager authenticationManager,
            JwtService jwtService,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.authenticationManager = authenticationManager;
        this.jwtService = jwtService;
        this.passwordEncoder = passwordEncoder;
    }

    // Create First Admin Manually
    @Transactional
    public String setupAdmin(SetupAdminRequest request) {

        if (userRepository.countByRole(Role.ADMIN) > 0) {
            throw new BadRequestException(
                    "Admin already exists. Setup is not allowed");
        }

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException(
                    "Email already exists");
        }

        User admin = new User();

        admin.setEmail(email);
        admin.setPassword(
                passwordEncoder.encode(request.getPassword()));
        admin.setRole(Role.ADMIN);
        admin.setActive(true);

        userRepository.save(admin);

        return "First Admin created successfully";
    }

    // Login
    public LoginResponse login(LoginRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        email,
                        request.getPassword()));

        User user = userRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() ->
                        new BadRequestException(
                                "Invalid email or password"));

        if (!user.isActive()) {
            throw new BadRequestException(
                    "Your account is inactive");
        }

        String token = jwtService.generateToken(user.getEmail());

        LoginResponse response = new LoginResponse();

        response.setToken(token);
        response.setEmail(user.getEmail());
        response.setRole(user.getRole().name());
        response.setUserId(user.getUserId());
        response.setMessage("Login successful");

        return response;
    }
}
