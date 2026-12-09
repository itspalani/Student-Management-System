
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.SchoolClassRequest;
import com.example.student_management_system.model.SchoolClass;
import com.example.student_management_system.service.SchoolClassService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/classes")
@CrossOrigin(origins = "http://localhost:5173")
public class SchoolClassController {

    private final SchoolClassService schoolClassService;

    public SchoolClassController(SchoolClassService schoolClassService) {
        this.schoolClassService = schoolClassService;
    }

    // Add Class - ADMIN
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClass> createClass(
            @Valid @RequestBody SchoolClassRequest request) {

        SchoolClass schoolClass =
                schoolClassService.createClass(request);

        return ResponseEntity
                .status(HttpStatus.CREATED)
                .body(schoolClass);
    }

    // Get All Classes
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<SchoolClass>> getAllClasses() {

        return ResponseEntity.ok(
                schoolClassService.getAllClasses());
    }

    // Get Active Classes
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<SchoolClass>> getActiveClasses() {

        return ResponseEntity.ok(
                schoolClassService.getActiveClasses());
    }

    // Get Class By ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<SchoolClass> getClassById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                schoolClassService.getClassById(id));
    }

    // Update Class - ADMIN
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClass> updateClass(
            @PathVariable Long id,
            @Valid @RequestBody SchoolClassRequest request) {

        return ResponseEntity.ok(
                schoolClassService.updateClass(id, request));
    }

    // Activate / Deactivate Class - ADMIN
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SchoolClass> updateClassStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        return ResponseEntity.ok(
                schoolClassService.updateClassStatus(id, active));
    }

    // Delete Class (Soft Delete) - ADMIN
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteClass(
            @PathVariable Long id) {

        schoolClassService.deleteClass(id);

        return ResponseEntity.ok(
                "Class deactivated successfully");
    }
}
