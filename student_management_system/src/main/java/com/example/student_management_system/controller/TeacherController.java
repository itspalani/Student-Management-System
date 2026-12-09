
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.TeacherRequest;
import com.example.student_management_system.model.Teacher;
import com.example.student_management_system.service.TeacherService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/teachers")
@CrossOrigin(origins = "http://localhost:5173")
@PreAuthorize("hasRole('ADMIN')")
public class TeacherController {

    private final TeacherService teacherService;

    public TeacherController(TeacherService teacherService) {
        this.teacherService = teacherService;
    }

    // Add Teacher
    @PostMapping
    public ResponseEntity<Teacher> addTeacher(
            @Valid @RequestBody TeacherRequest request) {

        Teacher teacher =
                teacherService.addTeacher(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(teacher);
    }

    // Get All Teachers
    @GetMapping
    public ResponseEntity<List<Teacher>> getAllTeachers() {

        return ResponseEntity.ok(
                teacherService.getAllTeachers());
    }

    // Get Teacher By ID
    @GetMapping("/{id}")
    public ResponseEntity<Teacher> getTeacherById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                teacherService.getTeacherById(id));
    }

    // Update Teacher
    @PutMapping("/{id}")
    public ResponseEntity<Teacher> updateTeacher(
            @PathVariable Long id,
            @Valid @RequestBody TeacherRequest request) {

        return ResponseEntity.ok(
                teacherService.updateTeacher(id, request));
    }

    // Activate / Deactivate Teacher
    @PatchMapping("/{id}/status")
    public ResponseEntity<Teacher> updateTeacherStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        return ResponseEntity.ok(
                teacherService.updateTeacherStatus(id, active));
    }

    // Delete Teacher
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteTeacher(
            @PathVariable Long id) {

        teacherService.deleteTeacher(id);

        return ResponseEntity.ok(
                "Teacher deleted successfully");
    }
}
