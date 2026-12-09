
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.ExamMarkRequest;
import com.example.student_management_system.model.ExamMark;
import com.example.student_management_system.service.ExamMarkService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/exam-marks")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamMarkController {

    private final ExamMarkService service;

    public ExamMarkController(ExamMarkService service) {
        this.service = service;
    }

    // CREATE MARK
    @PostMapping
    @PreAuthorize("hasRole('ADMIN','TEACHER')")
    public ResponseEntity<ExamMark> create(
            @Valid @RequestBody ExamMarkRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createMark(request));
    }

    // GET ALL MARKS
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
    public ResponseEntity<List<ExamMark>> getAll() {

        return ResponseEntity.ok(service.getAllMarks());
    }

    // GET MARK BY ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','PARENT')")
    public ResponseEntity<ExamMark> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.getMarkById(id));
    }

    // GET MARKS BY STUDENT
    @GetMapping("/student/{studentId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER' ,'PARENT')")
    public ResponseEntity<List<ExamMark>> getByStudent(
            @PathVariable Long studentId) {

        return ResponseEntity.ok(
                service.getMarksByStudent(studentId));
    }

    // GET MARKS BY EXAM
    @GetMapping("/exam/{examId}")
    @PreAuthorize("hasRole('ADMIN','TEACHER')")
    public ResponseEntity<List<ExamMark>> getByExam(
            @PathVariable Long examId) {

        return ResponseEntity.ok(
                service.getMarksByExam(examId));
    }

    // GET STUDENT MARKS FOR AN EXAM
    @GetMapping("/student/{studentId}/exam/{examId}")
    @PreAuthorize("hasAnyRole('ADMIN','PARENT')")
    public ResponseEntity<List<ExamMark>> getStudentExamMarks(
            @PathVariable Long studentId,
            @PathVariable Long examId) {

        return ResponseEntity.ok(
                service.getStudentExamMarks(studentId, examId));
    }

    // UPDATE MARK
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ExamMark> update(
            @PathVariable Long id,
            @Valid @RequestBody ExamMarkRequest request) {

        return ResponseEntity.ok(
                service.updateMark(id, request));
    }

    // DELETE MARK
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(
            @PathVariable Long id) {

        service.deleteMark(id);

        return ResponseEntity.ok("Mark deleted successfully");
    }
}
