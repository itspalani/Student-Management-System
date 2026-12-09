
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.AttendanceRequest;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.Attendance;
import com.example.student_management_system.model.Student;
import com.example.student_management_system.repository.AttendanceRepository;
import com.example.student_management_system.repository.StudentRepository;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final StudentRepository studentRepository;

    public AttendanceService(
            AttendanceRepository attendanceRepository,
            StudentRepository studentRepository) {

        this.attendanceRepository = attendanceRepository;
        this.studentRepository = studentRepository;
    }

    // ADD ATTENDANCE
    @Transactional
    public Attendance addAttendance(AttendanceRequest request) {

        Student student = getStudent(request.getStudentId());

        boolean duplicate =
                attendanceRepository
                .existsByStudent_StudentIdAndAttendanceDate(
                        request.getStudentId(),
                        request.getAttendanceDate());

        if (duplicate) {
            throw new DuplicateResourceException(
                    "Attendance already marked for this student on this date");
        }

        Attendance attendance = new Attendance();

        attendance.setStudent(student);
        attendance.setAttendanceDate(request.getAttendanceDate());
        attendance.setStatus(request.getStatus());
        attendance.setRemarks(request.getRemarks());

        attendance.setSchoolClass(student.getSchoolClass());
        attendance.setClassSection(student.getClassSection());

        return attendanceRepository.save(attendance);
    }

    // GET ALL ATTENDANCE
    @Transactional(readOnly = true)
    public List<Attendance> getAllAttendance() {

        return attendanceRepository.findAll();
    }

    // GET ATTENDANCE BY ID
    @Transactional(readOnly = true)
    public Attendance getAttendanceById(Long id) {

        return attendanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Attendance not found with ID: " + id));
    }

    // GET ATTENDANCE BY STUDENT
    @Transactional(readOnly = true)
    public List<Attendance> getAttendanceByStudent(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException(
                    "Student not found with ID: " + studentId);
        }

        return attendanceRepository
                .findByStudent_StudentId(studentId);
    }

    // UPDATE ATTENDANCE
    @Transactional
    public Attendance updateAttendance(
            Long id,
            AttendanceRequest request) {

        Attendance attendance = getAttendanceById(id);

        Student student = getStudent(request.getStudentId());

        boolean duplicate =
                attendanceRepository
                .existsByStudent_StudentIdAndAttendanceDateAndAttendanceIdNot(
                        request.getStudentId(),
                        request.getAttendanceDate(),
                        id);

        if (duplicate) {
            throw new DuplicateResourceException(
                    "Attendance already exists for this student on this date");
        }

        attendance.setStudent(student);
        attendance.setAttendanceDate(request.getAttendanceDate());
        attendance.setStatus(request.getStatus());
        attendance.setRemarks(request.getRemarks());

        attendance.setSchoolClass(student.getSchoolClass());
        attendance.setClassSection(student.getClassSection());

        return attendanceRepository.save(attendance);
    }

    // DELETE ATTENDANCE
    @Transactional
    public void deleteAttendance(Long id) {

        Attendance attendance = getAttendanceById(id);

        attendanceRepository.delete(attendance);
    }

    // GET STUDENT
    private Student getStudent(Long studentId) {

        return studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with ID: " + studentId));
    }
}
