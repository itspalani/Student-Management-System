
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.HomeworkRequest;
import com.example.student_management_system.model.Homework;
import com.example.student_management_system.service.HomeworkService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/homework")
@CrossOrigin(origins = "http://localhost:5173")
public class HomeworkController {

    private final HomeworkService service;

    public HomeworkController(HomeworkService service) {
        this.service = service;
    }

    // CREATE HOMEWORK
    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Homework> create(
            @Valid @RequestBody HomeworkRequest request,
            Authentication authentication) {

        boolean isAdmin = isAdmin(authentication);

        Homework homework = service.createHomework(
                request,
                authentication.getName(),
                isAdmin);

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(homework);
    }

    // GET ALL HOMEWORK
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Homework>> getAll() {

        return ResponseEntity.ok(service.getAllHomework());
    }

    // GET ACTIVE HOMEWORK
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Homework>> getActive() {

        return ResponseEntity.ok(service.getActiveHomework());
    }

    // GET HOMEWORK BY ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<Homework> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.getHomeworkById(id));
    }

    // GET HOMEWORK BY CLASS
    @GetMapping("/class/{classId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Homework>> getByClass(
            @PathVariable Long classId) {

        return ResponseEntity.ok(
                service.getHomeworkByClass(classId));
    }

    // GET HOMEWORK BY SECTION
    @GetMapping("/section/{sectionId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Homework>> getBySection(
            @PathVariable Long sectionId) {

        return ResponseEntity.ok(
                service.getHomeworkBySection(sectionId));
    }

    // GET HOMEWORK BY TEACHER
    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER')")
    public ResponseEntity<List<Homework>> getByTeacher(
            @PathVariable Long teacherId) {

        return ResponseEntity.ok(
                service.getHomeworkByTeacher(teacherId));
    }

    // UPDATE HOMEWORK
    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER')")
    public ResponseEntity<Homework> update(
            @PathVariable Long id,
            @Valid @RequestBody HomeworkRequest request,
            Authentication authentication) {

        if (isAdmin(authentication)) {
            return ResponseEntity.ok(
                    service.updateHomeworkAsAdmin(id, request));
        }

        return ResponseEntity.ok(
                service.updateHomework(
                        id, request, authentication.getName()));
    }

    // DELETE HOMEWORK
    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER')")
    public ResponseEntity<String> delete(
            @PathVariable Long id,
            Authentication authentication) {

        service.deleteHomework(
                id,
                authentication.getName(),
                isAdmin(authentication));

        return ResponseEntity.ok(
                "Homework deactivated successfully");
    }

    private boolean isAdmin(Authentication authentication) {

        return authentication.getAuthorities().stream()
                .anyMatch(authority ->
                        authority.getAuthority().equals("ROLE_ADMIN"));
    }
}
