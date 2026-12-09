
package com.example.student_management_system.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.ParentRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.Parent;
import com.example.student_management_system.model.Role;
import com.example.student_management_system.model.Student;
import com.example.student_management_system.model.User;
import com.example.student_management_system.repository.ParentRepository;
import com.example.student_management_system.repository.StudentRepository;
import com.example.student_management_system.repository.UserRepository;

@Service
@Transactional
public class ParentService {

    private final ParentRepository parentRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ParentService(
            ParentRepository parentRepository,
            StudentRepository studentRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.parentRepository = parentRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Add Parent
    public Parent addParent(ParentRequest request) {

        String loginEmail = request.getLoginEmail().trim();

        if (request.getPassword() == null
                || request.getPassword().isBlank()) {
            throw new BadRequestException(
                    "Parent password is required");
        }

        checkParentEmail(request.getEmail(), null);

        if (userRepository.existsByEmailIgnoreCase(loginEmail)) {
            throw new DuplicateResourceException(
                    "Login email already exists");
        }

        List<Student> students = getStudents(request.getStudentIds());

        User user = new User();
        user.setEmail(loginEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.PARENT);
        user.setActive(true);

        userRepository.save(user);

        Parent parent = new Parent();

        mapRequestToParent(request, parent);

        parent.setUser(user);
        parent.setStudents(students);
        parent.setStatus("ACTIVE");

        return parentRepository.save(parent);
    }

    // Get All Parents
    @Transactional(readOnly = true)
    public List<Parent> getAllParents() {
        return parentRepository.findAll();
    }

    // Get Active Parents
    @Transactional(readOnly = true)
    public List<Parent> getActiveParents() {

        List<Parent> parents = parentRepository.findAll();

        return parents.stream()
                .filter(parent -> "ACTIVE".equals(parent.getStatus()))
                .toList();
    }

    // Get Parent By ID
    @Transactional(readOnly = true)
    public Parent getParentById(Long id) {

        return parentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Parent not found with ID: " + id));
    }

    // Get Parent By User ID
    @Transactional(readOnly = true)
    public Parent getParentByUserId(Long userId) {

        return parentRepository.findByUserUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Parent not found for user ID: " + userId));
    }

    // Update Parent
    public Parent updateParent(Long id, ParentRequest request) {

        Parent parent = getParentById(id);

        checkParentEmail(request.getEmail(), id);

        User user = parent.getUser();

        if (user == null) {
            throw new BadRequestException(
                    "Parent login account is not linked");
        }

        String loginEmail = request.getLoginEmail().trim();

        if (!loginEmail.equalsIgnoreCase(user.getEmail())
                && userRepository.existsByEmailIgnoreCase(loginEmail)) {

            throw new DuplicateResourceException(
                    "Login email already exists");
        }

        user.setEmail(loginEmail);

        if (request.getPassword() != null
                && !request.getPassword().isBlank()) {

            user.setPassword(
                    passwordEncoder.encode(request.getPassword()));
        }

        userRepository.save(user);

        mapRequestToParent(request, parent);

        parent.setStudents(getStudents(request.getStudentIds()));

        return parentRepository.save(parent);
    }

    // Activate / Deactivate Parent
    public String updateParentStatus(Long id, boolean active) {

        Parent parent = getParentById(id);

        parent.setStatus(active ? "ACTIVE" : "INACTIVE");

        if (parent.getUser() != null) {
            parent.getUser().setActive(active);
            userRepository.save(parent.getUser());
        }

        parentRepository.save(parent);

        return active
                ? "Parent activated successfully"
                : "Parent deactivated successfully";
    }

    // Soft Delete Parent
    public String deleteParent(Long id) {

        Parent parent = getParentById(id);

        parent.setStatus("INACTIVE");

        if (parent.getUser() != null) {
            parent.getUser().setActive(false);
            userRepository.save(parent.getUser());
        }

        parentRepository.save(parent);

        return "Parent deactivated successfully";
    }

    // Map request fields
    private void mapRequestToParent(
            ParentRequest request, Parent parent) {

        parent.setFirstName(request.getFirstName().trim());
        parent.setLastName(request.getLastName());
        parent.setRelationship(request.getRelationship().trim());
        parent.setEmail(request.getEmail());
        parent.setMobileNumber(request.getMobileNumber());
        parent.setOccupation(request.getOccupation());
        parent.setAddress(request.getAddress());
        parent.setCity(request.getCity());
        parent.setState(request.getState());
        parent.setPincode(request.getPincode());
    }

    // Validate parent email
    private void checkParentEmail(String email, Long parentId) {

        if (email == null || email.isBlank()) {
            return;
        }

        boolean exists;

        if (parentId == null) {
            exists = parentRepository.existsByEmailIgnoreCase(email);
        } else {
            exists = parentRepository
                    .existsByEmailIgnoreCaseAndParentIdNot(email, parentId);
        }

        if (exists) {
            throw new DuplicateResourceException(
                    "Parent email already exists");
        }
    }

    // Validate and get selected students
    private List<Student> getStudents(List<Long> studentIds) {

        if (studentIds == null || studentIds.isEmpty()) {
            throw new BadRequestException(
                    "At least one student must be selected");
        }

        Set<Long> uniqueIds = new HashSet<>(studentIds);

        if (uniqueIds.size() != studentIds.size()) {
            throw new BadRequestException(
                    "Duplicate student IDs are not allowed");
        }

        List<Student> students = new ArrayList<>();

        for (Long studentId : studentIds) {

            Student student = studentRepository.findById(studentId)
                    .orElseThrow(() -> new ResourceNotFoundException(
                            "Student not found with ID: " + studentId));

            if (!"ACTIVE".equals(student.getStatus())) {
                throw new BadRequestException(
                        "Cannot link inactive student: " + studentId);
            }

            students.add(student);
        }

        return students;
    }
}
