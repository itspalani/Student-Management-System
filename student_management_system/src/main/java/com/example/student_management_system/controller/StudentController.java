
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.StudentRequest;
import com.example.student_management_system.model.Student;
import com.example.student_management_system.service.StudentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/students")
@CrossOrigin(origins = "http://localhost:5173")
public class StudentController {

        private final StudentService studentService;

        public StudentController(StudentService studentService) {
                this.studentService = studentService;
        }

        // Add Student - ADMIN
        @PostMapping
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<Student> addStudent(
                        @Valid @RequestBody StudentRequest request) {

                return ResponseEntity.status(HttpStatus.CREATED)
                                .body(studentService.addStudent(request));
        }

        // Get All Students
        @GetMapping
        @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
        public ResponseEntity<List<Student>> getAllStudents() {

                return ResponseEntity.ok(
                                studentService.getAllStudents());
        }

        // Get Active Students
        @GetMapping("/active")
        @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
        public ResponseEntity<List<Student>> getActiveStudents() {

                return ResponseEntity.ok(
                                studentService.getActiveStudents());
        }

        // Get Student By ID
        @GetMapping("/{id}")
        @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
        public ResponseEntity<Student> getStudentById(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                studentService.getStudentById(id));
        }

        // Get Students By Class
        @GetMapping("/class/{classId}")
        @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
        public ResponseEntity<List<Student>> getStudentsByClass(
                        @PathVariable Long classId) {

                return ResponseEntity.ok(
                                studentService.getStudentsByClass(classId));
        }

        // Get Students By Section
        @GetMapping("/section/{sectionId}")
        @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
        public ResponseEntity<List<Student>> getStudentsBySection(
                        @PathVariable Long sectionId) {

                return ResponseEntity.ok(
                                studentService.getStudentsBySection(sectionId));
        }

        // Update Student - ADMIN
        @PutMapping("/{id}")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<Student> updateStudent(
                        @PathVariable Long id,
                        @Valid @RequestBody StudentRequest request) {

                return ResponseEntity.ok(
                                studentService.updateStudent(id, request));
        }

        // Activate / Deactivate Student - ADMIN
        @PatchMapping("/{id}/status")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<String> updateStudentStatus(
                        @PathVariable Long id,
                        @RequestParam boolean active) {

                return ResponseEntity.ok(
                                studentService.updateStudentStatus(id, active));
        }

        // Soft Delete Student - ADMIN
        @DeleteMapping("/{id}")
        @PreAuthorize("hasRole('ADMIN')")
        public ResponseEntity<String> deleteStudent(
                        @PathVariable Long id) {

                return ResponseEntity.ok(
                                studentService.deleteStudent(id));
        }

        @GetMapping("/user/{userId}")
        @PreAuthorize("hasAnyRole('ADMIN','STUDENT')")
        public ResponseEntity<Student> getStudentByUserId(
                        @PathVariable Long userId) {

                return ResponseEntity.ok(
                                studentService.getStudentByUserId(userId));
        }
}
