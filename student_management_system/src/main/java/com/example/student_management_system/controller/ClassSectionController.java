
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.ClassSectionRequest;
import com.example.student_management_system.model.ClassSection;
import com.example.student_management_system.service.ClassSectionService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/sections")
@CrossOrigin(origins = "http://localhost:5173")
public class ClassSectionController {

    private final ClassSectionService service;

    public ClassSectionController(ClassSectionService service) {
        this.service = service;
    }

    // Add Section - ADMIN
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClassSection> create(
            @Valid @RequestBody ClassSectionRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createSection(request));
    }

    // Get All Sections
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<ClassSection>> getAll() {

        return ResponseEntity.ok(service.getAllSections());
    }

    // Get Active Sections
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<ClassSection>> getActive() {

        return ResponseEntity.ok(service.getActiveSections());
    }

    // Get Section By ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<ClassSection> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.getSectionById(id));
    }

    // Get Sections By Class
    @GetMapping("/class/{classId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<ClassSection>> getByClass(
            @PathVariable Long classId) {

        return ResponseEntity.ok(
                service.getSectionsByClass(classId));
    }

    // Get Sections By Teacher
    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER')")
    public ResponseEntity<List<ClassSection>> getByTeacher(
            @PathVariable Long teacherId) {

        return ResponseEntity.ok(
                service.getSectionsByTeacher(teacherId));
    }

    // Update Section - ADMIN
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClassSection> update(
            @PathVariable Long id,
            @Valid @RequestBody ClassSectionRequest request) {

        return ResponseEntity.ok(
                service.updateSection(id, request));
    }

    // Activate / Deactivate - ADMIN
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ClassSection> updateStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        return ResponseEntity.ok(
                service.updateSectionStatus(id, active));
    }

    // Soft Delete - ADMIN
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(
            @PathVariable Long id) {

        service.deleteSection(id);

        return ResponseEntity.ok(
                "Section deactivated successfully");
    }
}
