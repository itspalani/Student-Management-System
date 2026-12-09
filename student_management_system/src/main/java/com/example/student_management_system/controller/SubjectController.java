
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.SubjectRequest;
import com.example.student_management_system.model.Subject;
import com.example.student_management_system.service.SubjectService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/subjects")
@CrossOrigin(origins = "http://localhost:5173")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    // CREATE SUBJECT
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> createSubject(
            @Valid @RequestBody SubjectRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(subjectService.createSubject(request));
    }

    // GET ALL SUBJECTS
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Subject>> getAllSubjects() {

        return ResponseEntity.ok(subjectService.getAllSubjects());
    }

    // GET ACTIVE SUBJECTS
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Subject>> getActiveSubjects() {

        return ResponseEntity.ok(subjectService.getActiveSubjects());
    }

    // GET SUBJECT BY ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<Subject> getSubjectById(
            @PathVariable Long id) {

        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    // GET SUBJECTS BY CLASS
    @GetMapping("/class/{classId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Subject>> getSubjectsByClass(
            @PathVariable Long classId) {

        return ResponseEntity.ok(
                subjectService.getSubjectsByClass(classId));
    }

    // GET SUBJECTS BY TEACHER
    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Subject>> getSubjectsByTeacher(
            @PathVariable Long teacherId) {

        return ResponseEntity.ok(
                subjectService.getSubjectsByTeacher(teacherId));
    }

    // UPDATE SUBJECT
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> updateSubject(
            @PathVariable Long id,
            @Valid @RequestBody SubjectRequest request) {

        return ResponseEntity.ok(
                subjectService.updateSubject(id, request));
    }

    // ACTIVATE / DEACTIVATE SUBJECT
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Subject> updateSubjectStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        return ResponseEntity.ok(
                subjectService.updateSubjectStatus(id, active));
    }

    // DELETE SUBJECT (SOFT DELETE)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteSubject(
            @PathVariable Long id) {

        subjectService.deleteSubject(id);

        return ResponseEntity.ok("Subject deactivated successfully");
    }
}
