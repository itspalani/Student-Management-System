
package com.example.student_management_system.repository;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Student;

public interface StudentRepository extends JpaRepository<Student, Long> {

    Optional<Student> findByAdmissionNumber(String admissionNumber);

    boolean existsByAdmissionNumber(String admissionNumber);

    boolean existsByAdmissionNumberAndStudentIdNot(
            String admissionNumber, Long studentId);

    List<Student> findByStatus(String status);

    List<Student> findBySchoolClassClassId(Long classId);

    List<Student> findByClassSectionSectionId(Long sectionId);

    Optional<Student> findByUserUserId(Long userId);
}
