
package com.example.student_management_system.service;

import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.UserRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.Role;
import com.example.student_management_system.model.User;
import com.example.student_management_system.repository.UserRepository;

@Service
public class AdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public AdminService(
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Create User
    @Transactional
    public User createUser(UserRequest request) {

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new DuplicateResourceException(
                    "Email already exists");
        }

        User user = new User();

        user.setEmail(email);
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));
        user.setRole(request.getRole());
        user.setActive(true);

        return userRepository.save(user);
    }

    // Get All Users
    public List<User> getAllUsers() {
        return userRepository.findAll();
    }

    // Get User By ID
    public User getUserById(Long id) {

        return userRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "User not found with ID: " + id));
    }

    // Update User
    @Transactional
    public User updateUser(Long id, UserRequest request) {

        User user = getUserById(id);

        String email = request.getEmail()
                .trim()
                .toLowerCase(Locale.ROOT);

        if (!email.equalsIgnoreCase(user.getEmail())
                && userRepository.existsByEmailIgnoreCase(email)) {

            throw new DuplicateResourceException(
                    "Email already exists");
        }

        // Update email
        user.setEmail(email);

        // Update password with BCrypt
        user.setPassword(
                passwordEncoder.encode(request.getPassword()));

        // Prevent removing the last Admin role
        if (user.getRole() == Role.ADMIN
                && request.getRole() != Role.ADMIN
                && userRepository.countByRole(Role.ADMIN) <= 1) {

            throw new BadRequestException(
                    "Cannot change the role of the last Admin");
        }

        user.setRole(request.getRole());

        return userRepository.save(user);
    }

    // Delete User
    @Transactional
    public String deleteUser(Long id) {

        User user = getUserById(id);

        if (user.getRole() == Role.ADMIN
                && userRepository.countByRole(Role.ADMIN) <= 1) {

            throw new BadRequestException(
                    "Cannot delete the last Admin");
        }

        userRepository.delete(user);

        return "User deleted successfully";
    }

    // Activate / Deactivate User
    @Transactional
    public String updateUserStatus(Long id, boolean active) {

        User user = getUserById(id);

        if (!active
                && user.getRole() == Role.ADMIN
                && userRepository.countByRole(Role.ADMIN) <= 1) {

            throw new BadRequestException(
                    "Cannot deactivate the last Admin");
        }

        user.setActive(active);

        userRepository.save(user);

        if (active) {
            return "User activated successfully";
        }

        return "User deactivated successfully";
    }
}
