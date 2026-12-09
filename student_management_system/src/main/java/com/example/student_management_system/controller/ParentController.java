
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.ParentRequest;
import com.example.student_management_system.model.Parent;
import com.example.student_management_system.service.ParentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/parents")
@CrossOrigin(origins = "http://localhost:5173")
public class ParentController {

    private final ParentService parentService;

    public ParentController(ParentService parentService) {
        this.parentService = parentService;
    }

    // Add Parent - ADMIN
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Parent> addParent(
            @Valid @RequestBody ParentRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(parentService.addParent(request));
    }

    // Get All Parents
    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Parent>> getAllParents() {

        return ResponseEntity.ok(
                parentService.getAllParents());
    }

    // Get Active Parents
    @GetMapping("/active")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<Parent>> getActiveParents() {

        return ResponseEntity.ok(
                parentService.getActiveParents());
    }

    // Get Parent By ID
    @GetMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Parent> getParentById(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                parentService.getParentById(id));
    }

    // Get Parent By User ID
    @GetMapping("/user/{userId}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public ResponseEntity<Parent> getParentByUserId(
            @PathVariable Long userId) {

        return ResponseEntity.ok(
                parentService.getParentByUserId(userId));
    }

    // Update Parent - ADMIN
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Parent> updateParent(
            @PathVariable Long id,
            @Valid @RequestBody ParentRequest request) {

        return ResponseEntity.ok(
                parentService.updateParent(id, request));
    }

    // Activate / Deactivate Parent - ADMIN
    @PatchMapping("/{id}/status")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> updateParentStatus(
            @PathVariable Long id,
            @RequestParam boolean active) {

        return ResponseEntity.ok(
                parentService.updateParentStatus(id, active));
    }

    // Soft Delete Parent - ADMIN
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteParent(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                parentService.deleteParent(id));
    }
}
