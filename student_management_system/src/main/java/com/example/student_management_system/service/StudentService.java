
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.StudentRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.*;
import com.example.student_management_system.repository.*;

@Service
@Transactional
public class StudentService {

    private final StudentRepository studentRepository;
    private final SchoolClassRepository schoolClassRepository;
    private final ClassSectionRepository sectionRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(
            StudentRepository studentRepository,
            SchoolClassRepository schoolClassRepository,
            ClassSectionRepository sectionRepository,
            UserRepository userRepository,
            PasswordEncoder passwordEncoder) {

        this.studentRepository = studentRepository;
        this.schoolClassRepository = schoolClassRepository;
        this.sectionRepository = sectionRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // Add Student
    public Student addStudent(StudentRequest request) {

        String admissionNumber = request.getAdmissionNumber().trim();
        String loginEmail = request.getLoginEmail().trim();

        if (request.getPassword() == null
                || request.getPassword().isBlank()) {
            throw new BadRequestException(
                    "Student password is required");
        }

        if (studentRepository.existsByAdmissionNumber(admissionNumber)) {
            throw new DuplicateResourceException(
                    "Admission number already exists");
        }

        if (userRepository.existsByEmailIgnoreCase(loginEmail)) {
            throw new DuplicateResourceException(
                    "Login email already exists");
        }

        SchoolClass schoolClass = getActiveClass(request.getClassId());
        ClassSection section = getActiveSection(request.getSectionId());

        validateSectionBelongsToClass(section, schoolClass);

        User user = new User();
        user.setEmail(loginEmail);
        user.setPassword(passwordEncoder.encode(request.getPassword()));
        user.setRole(Role.STUDENT);
        user.setActive(true);

        userRepository.save(user);

        Student student = new Student();

        mapRequestToStudent(request, student);

        student.setAdmissionNumber(admissionNumber);
        student.setSchoolClass(schoolClass);
        student.setClassSection(section);
        student.setUser(user);
        student.setStatus("ACTIVE");

        return studentRepository.save(student);
    }

    // Get All Students
    @Transactional(readOnly = true)
    public List<Student> getAllStudents() {
        return studentRepository.findAll();
    }

    // Get Active Students
    @Transactional(readOnly = true)
    public List<Student> getActiveStudents() {
        return studentRepository.findByStatus("ACTIVE");
    }

    // Get Student By ID
    @Transactional(readOnly = true)
    public Student getStudentById(Long id) {

        return studentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with ID: " + id));
    }

    // Get Students By Class
    @Transactional(readOnly = true)
    public List<Student> getStudentsByClass(Long classId) {

        getClassById(classId);

        return studentRepository.findBySchoolClassClassId(classId);
    }

    // Get Students By Section
    @Transactional(readOnly = true)
    public List<Student> getStudentsBySection(Long sectionId) {

        getSectionById(sectionId);

        return studentRepository.findByClassSectionSectionId(sectionId);
    }

    // Update Student
    public Student updateStudent(Long id, StudentRequest request) {

        Student student = getStudentById(id);

        String admissionNumber = request.getAdmissionNumber().trim();
        String loginEmail = request.getLoginEmail().trim();

        if (!admissionNumber.equalsIgnoreCase(
                student.getAdmissionNumber())
                && studentRepository.existsByAdmissionNumber(
                        admissionNumber)) {

            throw new DuplicateResourceException(
                    "Admission number already exists");
        }

        SchoolClass schoolClass = getActiveClass(request.getClassId());
        ClassSection section = getActiveSection(request.getSectionId());

        validateSectionBelongsToClass(section, schoolClass);

        User user = student.getUser();

        if (user == null) {
            throw new BadRequestException(
                    "Student login account is not linked");
        }

        if (!loginEmail.equalsIgnoreCase(user.getEmail())
                && userRepository.existsByEmailIgnoreCase(loginEmail)) {

            throw new DuplicateResourceException(
                    "Login email already exists");
        }

        user.setEmail(loginEmail);

        // Password is changed only when a new password is provided
        if (request.getPassword() != null
                && !request.getPassword().isBlank()) {

            user.setPassword(
                    passwordEncoder.encode(request.getPassword()));
        }

        userRepository.save(user);

        mapRequestToStudent(request, student);

        student.setAdmissionNumber(admissionNumber);
        student.setSchoolClass(schoolClass);
        student.setClassSection(section);

        return studentRepository.save(student);
    }

    // Activate / Deactivate Student
    public String updateStudentStatus(Long id, boolean active) {

        Student student = getStudentById(id);

        student.setStatus(active ? "ACTIVE" : "INACTIVE");

        if (student.getUser() != null) {
            student.getUser().setActive(active);
            userRepository.save(student.getUser());
        }

        studentRepository.save(student);

        return active
                ? "Student activated successfully"
                : "Student deactivated successfully";
    }

    // Soft Delete Student
    public String deleteStudent(Long id) {

        Student student = getStudentById(id);

        student.setStatus("INACTIVE");

        if (student.getUser() != null) {
            student.getUser().setActive(false);
            userRepository.save(student.getUser());
        }

        studentRepository.save(student);

        return "Student deactivated successfully";
    }

    // Map DTO fields to Student
    private void mapRequestToStudent(
            StudentRequest request, Student student) {

        student.setAdmissionNumber(request.getAdmissionNumber().trim());
        student.setFirstName(request.getFirstName().trim());
        student.setLastName(request.getLastName());
        student.setGender(request.getGender());
        student.setDateOfBirth(request.getDateOfBirth());
        student.setEmail(request.getEmail());
        student.setMobileNumber(request.getMobileNumber());
        student.setBloodGroup(request.getBloodGroup());
        student.setAdmissionDate(request.getAdmissionDate());
        student.setAddress(request.getAddress());
        student.setCity(request.getCity());
        student.setState(request.getState());
        student.setPincode(request.getPincode());
    }

    // Find Class
    private SchoolClass getClassById(Long classId) {

        return schoolClassRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found with ID: " + classId));
    }

    private SchoolClass getActiveClass(Long classId) {

        SchoolClass schoolClass = getClassById(classId);

        if (!"ACTIVE".equals(schoolClass.getStatus())) {
            throw new BadRequestException(
                    "Selected class is inactive");
        }

        return schoolClass;
    }

    // Find Section
    private ClassSection getSectionById(Long sectionId) {

        return sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Section not found with ID: " + sectionId));
    }

    private ClassSection getActiveSection(Long sectionId) {

        ClassSection section = getSectionById(sectionId);

        if (!"ACTIVE".equals(section.getStatus())) {
            throw new BadRequestException(
                    "Selected section is inactive");
        }

        return section;
    }

    // Check selected section belongs to selected class
    private void validateSectionBelongsToClass(
            ClassSection section, SchoolClass schoolClass) {

        if (section.getSchoolClass() == null
                || !section.getSchoolClass().getClassId()
                        .equals(schoolClass.getClassId())) {

            throw new BadRequestException(
                    "Selected section does not belong to selected class");
        }
    }

    @Transactional(readOnly = true)
public Student getStudentByUserId(Long userId) {

    return studentRepository.findByUserUserId(userId)
            .orElseThrow(() -> new ResourceNotFoundException(
                    "Student not found for user ID: " + userId));
}
}
