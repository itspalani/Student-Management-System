
package com.example.student_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.ExamMark;

public interface ExamMarkRepository extends JpaRepository<ExamMark, Long> {

    List<ExamMark> findByStudentStudentId(Long studentId);

    List<ExamMark> findByExamExamId(Long examId);

    List<ExamMark> findBySubjectSubjectId(Long subjectId);

    List<ExamMark> findByStudentStudentIdAndExamExamId(
            Long studentId, Long examId);

    boolean existsByStudentStudentIdAndExamExamIdAndSubjectSubjectId(
            Long studentId, Long examId, Long subjectId);

    boolean existsByStudentStudentIdAndExamExamIdAndSubjectSubjectIdAndMarkIdNot(
            Long studentId, Long examId, Long subjectId, Long markId);
}
