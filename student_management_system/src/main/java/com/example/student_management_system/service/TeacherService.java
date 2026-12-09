
package com.example.student_management_system.service;

import java.util.List;
import java.util.Locale;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.TeacherRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.Role;
import com.example.student_management_system.model.Teacher;
import com.example.student_management_system.model.User;
import com.example.student_management_system.repository.TeacherRepository;
import com.example.student_management_system.repository.UserRepository;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public TeacherService(
            TeacherRepository teacherRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Add Teacher
    @Transactional
    public Teacher addTeacher(TeacherRequest request) {

        String employeeNumber =
                request.getEmployeeNumber().trim();

        String loginEmail =
                request.getLoginEmail()
                        .trim()
                        .toLowerCase(Locale.ROOT);

        // Check employee number
        if (teacherRepository.existsByEmployeeNumber(employeeNumber)) {
            throw new DuplicateResourceException(
                    "Employee number already exists");
        }

        // Check teacher login email
        if (teacherRepository.existsByLoginEmail(loginEmail)) {
            throw new DuplicateResourceException(
                    "Teacher login email already exists");
        }

        // Check whether login account already exists
        User user = userRepository.findByEmailIgnoreCase(loginEmail)
                .orElse(null);

        if (user != null) {

            // Existing account must belong to TEACHER role
            if (user.getRole() != Role.TEACHER) {
                throw new BadRequestException(
                        "This email is already assigned to another role");
            }

        } else {

            // If no account exists, password is required
            if (request.getPassword() == null
                    || request.getPassword().isBlank()) {

                throw new BadRequestException(
                        "Password is required to create a teacher login account");
            }

            String encodedPassword =
                    passwordEncoder.encode(request.getPassword());

            user = new User();
            user.setEmail(loginEmail);
            user.setPassword(encodedPassword);
            user.setRole(Role.TEACHER);
            user.setActive(true);

            userRepository.save(user);
        }

        Teacher teacher = new Teacher();

        copyRequestToTeacher(request, teacher);

        teacher.setEmployeeNumber(employeeNumber);
        teacher.setLoginEmail(loginEmail);

        // Use the same encrypted password as the login account
        teacher.setPassword(user.getPassword());

        teacher.setEmploymentStatus(
                user.isActive() ? "ACTIVE" : "INACTIVE");

        return teacherRepository.save(teacher);
    }

    // Get All Teachers
    @Transactional(readOnly = true)
    public List<Teacher> getAllTeachers() {

        return teacherRepository.findAll();
    }

    // Get Teacher By ID
    @Transactional(readOnly = true)
    public Teacher getTeacherById(Long id) {

        return teacherRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Teacher not found with ID: " + id));
    }

    // Update Teacher
    @Transactional
    public Teacher updateTeacher(
            Long id,
            TeacherRequest request) {

        Teacher existing = getTeacherById(id);

        String employeeNumber =
                request.getEmployeeNumber().trim();

        String loginEmail =
                request.getLoginEmail()
                        .trim()
                        .toLowerCase(Locale.ROOT);

        // Check duplicate employee number
        if (teacherRepository
                .existsByEmployeeNumberAndTeacherIdNot(
                        employeeNumber, id)) {

            throw new DuplicateResourceException(
                    "Employee number already exists");
        }

        // Check duplicate teacher login email
        if (teacherRepository
                .existsByLoginEmailAndTeacherIdNot(
                        loginEmail, id)) {

            throw new DuplicateResourceException(
                    "Teacher login email already exists");
        }

        // Find existing login account
        User user = userRepository
                .findByEmailIgnoreCase(existing.getLoginEmail())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Teacher login account not found"));

        if (user.getRole() != Role.TEACHER) {
            throw new BadRequestException(
                    "The linked account does not have TEACHER role");
        }

        // Check whether new login email belongs to another user
        if (!loginEmail.equalsIgnoreCase(user.getEmail())
                && userRepository.existsByEmailIgnoreCase(loginEmail)) {

            throw new DuplicateResourceException(
                    "Login email already exists");
        }

        // Update login email in users table
        user.setEmail(loginEmail);

        // Update password only when a new password is provided
        if (request.getPassword() != null
                && !request.getPassword().isBlank()) {

            String encodedPassword =
                    passwordEncoder.encode(request.getPassword());

            user.setPassword(encodedPassword);
            existing.setPassword(encodedPassword);
        } else {
            existing.setPassword(user.getPassword());
        }

        userRepository.save(user);

        // Update teacher details
        copyRequestToTeacher(request, existing);

        existing.setEmployeeNumber(employeeNumber);
        existing.setLoginEmail(loginEmail);
        existing.setEmploymentStatus(
                user.isActive() ? "ACTIVE" : "INACTIVE");

        return teacherRepository.save(existing);
    }

    // Activate / Deactivate Teacher
    @Transactional
    public Teacher updateTeacherStatus(
            Long id,
            boolean active) {

        Teacher teacher = getTeacherById(id);

        User user = userRepository
                .findByEmailIgnoreCase(teacher.getLoginEmail())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Teacher login account not found"));

        user.setActive(active);
        teacher.setEmploymentStatus(
                active ? "ACTIVE" : "INACTIVE");

        userRepository.save(user);

        return teacherRepository.save(teacher);
    }

    // Delete Teacher
    @Transactional
    public void deleteTeacher(Long id) {

        Teacher teacher = getTeacherById(id);

        User user = userRepository
                .findByEmailIgnoreCase(teacher.getLoginEmail())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Teacher login account not found"));

        teacherRepository.delete(teacher);
        userRepository.delete(user);
    }

    // Copy DTO values to Teacher entity
    private void copyRequestToTeacher(
            TeacherRequest request,
            Teacher teacher) {

        teacher.setFirstName(request.getFirstName().trim());
        teacher.setLastName(request.getLastName());
        teacher.setGender(request.getGender());
        teacher.setDateOfBirth(request.getDateOfBirth());
        teacher.setEmail(request.getEmail());
        teacher.setMobileNumber(request.getMobileNumber());
        teacher.setQualification(request.getQualification());
        teacher.setSpecialization(request.getSpecialization());
        teacher.setJoiningDate(request.getJoiningDate());
        teacher.setAddress(request.getAddress());
        teacher.setCity(request.getCity());
        teacher.setState(request.getState());
        teacher.setPincode(request.getPincode());
    }
}
