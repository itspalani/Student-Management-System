
package com.example.student_management_system.controller;

import java.time.DayOfWeek;
import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.example.student_management_system.dto.TimetableRequest;
import com.example.student_management_system.model.Timetable;
import com.example.student_management_system.service.TimetableService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/timetables")
@CrossOrigin(origins = "http://localhost:5173")
public class TimetableController {

    private final TimetableService service;

    public TimetableController(TimetableService service) {
        this.service = service;
    }

    // CREATE
    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Timetable> create(
            @Valid @RequestBody TimetableRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(service.createTimetable(request));
    }

    // GET ALL
    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Timetable>> getAll() {

        return ResponseEntity.ok(service.getAllTimetables());
    }

    // GET BY ID
    @GetMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<Timetable> getById(
            @PathVariable Long id) {

        return ResponseEntity.ok(service.getTimetableById(id));
    }

    // GET BY CLASS
    @GetMapping("/class/{classId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Timetable>> getByClass(
            @PathVariable Long classId) {

        return ResponseEntity.ok(
                service.getTimetableByClass(classId));
    }

    // GET BY SECTION
    @GetMapping("/section/{sectionId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Timetable>> getBySection(
            @PathVariable Long sectionId) {

        return ResponseEntity.ok(
                service.getTimetableBySection(sectionId));
    }

    // GET BY TEACHER
    @GetMapping("/teacher/{teacherId}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER')")
    public ResponseEntity<List<Timetable>> getByTeacher(
            @PathVariable Long teacherId) {

        return ResponseEntity.ok(
                service.getTimetableByTeacher(teacherId));
    }

    // GET BY DAY
    @GetMapping("/day/{day}")
    @PreAuthorize("hasAnyRole('ADMIN','TEACHER','STUDENT','PARENT')")
    public ResponseEntity<List<Timetable>> getByDay(
            @PathVariable DayOfWeek day) {

        return ResponseEntity.ok(
                service.getTimetableByDay(day));
    }

    // UPDATE
    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Timetable> update(
            @PathVariable Long id,
            @Valid @RequestBody TimetableRequest request) {

        return ResponseEntity.ok(
                service.updateTimetable(id, request));
    }

    // DELETE
    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<String> delete(
            @PathVariable Long id) {

        service.deleteTimetable(id);

        return ResponseEntity.ok(
                "Timetable deleted successfully");
    }
}
