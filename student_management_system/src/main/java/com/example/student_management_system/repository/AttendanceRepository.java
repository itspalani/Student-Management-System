
package com.example.student_management_system.repository;

import java.time.LocalDate;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Attendance;

public interface AttendanceRepository
        extends JpaRepository<Attendance, Long> {

    List<Attendance> findByStudent_StudentId(Long studentId);

    boolean existsByStudent_StudentIdAndAttendanceDate(
            Long studentId,
            LocalDate attendanceDate);

    boolean existsByStudent_StudentIdAndAttendanceDateAndAttendanceIdNot(
            Long studentId,
            LocalDate attendanceDate,
            Long attendanceId);
}
