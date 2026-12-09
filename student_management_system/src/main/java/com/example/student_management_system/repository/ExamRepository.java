
package com.example.student_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Exam;

public interface ExamRepository extends JpaRepository<Exam, Long> {

    List<Exam> findBySchoolClassClassId(Long classId);

    List<Exam> findByStatus(String status);

    List<Exam> findByAcademicYear(String academicYear);

    boolean existsByExamNameIgnoreCaseAndAcademicYearAndSchoolClassClassId(
            String examName, String academicYear, Long classId);

    boolean existsByExamNameIgnoreCaseAndAcademicYearAndSchoolClassClassIdAndExamIdNot(
            String examName, String academicYear, Long classId, Long examId);
}
