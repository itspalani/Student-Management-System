
package com.example.student_management_system.controller;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.ExamRequest;
import com.example.student_management_system.model.Exam;
import com.example.student_management_system.service.ExamService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/exams")
@CrossOrigin(origins = "http://localhost:5173")
public class ExamController {

    private final ExamService examService;

    public ExamController(ExamService examService) {
        this.examService = examService;
    }

    // CREATE EXAM
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Exam> createExam(
            @Valid @RequestBody ExamRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(examService.createExam(request));
    }

    // GET ALL EXAMS
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Exam>> getAllExams() {

        return ResponseEntity.ok(examService.getAllExams());
    }

    // GET ACTIVE EXAMS
    @GetMapping("/active")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Exam>> getActiveExams() {

        return ResponseEntity.ok(examService.getActiveExams());
    }

    // GET EXAM BY ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<Exam> getExamById(
            @PathVariable Long id) {

        return ResponseEntity.ok(examService.getExamById(id));
    }

    // GET EXAMS BY CLASS
    @GetMapping("/class/{classId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Exam>> getExamsByClass(
            @PathVariable Long classId) {

        return ResponseEntity.ok(
                examService.getExamsByClass(classId));
    }

    // GET EXAMS BY ACADEMIC YEAR
    @GetMapping("/academic-year/{academicYear}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Exam>> getExamsByAcademicYear(
            @PathVariable String academicYear) {

        return ResponseEntity.ok(
                examService.getExamsByAcademicYear(academicYear));
    }

    // UPDATE EXAM
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Exam> updateExam(
            @PathVariable Long id,
            @Valid @RequestBody ExamRequest request) {

        return ResponseEntity.ok(
                examService.updateExam(id, request));
    }

    // CANCEL EXAM
    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Exam> cancelExam(
            @PathVariable Long id) {

        return ResponseEntity.ok(
                examService.cancelExam(id));
    }

    // DELETE (SOFT CANCEL)
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> deleteExam(
            @PathVariable Long id) {

        examService.cancelExam(id);

        return ResponseEntity.ok("Exam cancelled successfully");
    }
}
