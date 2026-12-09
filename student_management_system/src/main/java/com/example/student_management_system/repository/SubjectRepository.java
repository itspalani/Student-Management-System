
package com.example.student_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Subject;

public interface SubjectRepository extends JpaRepository<Subject, Long> {

    boolean existsBySubjectCodeIgnoreCase(String subjectCode);

    boolean existsBySubjectCodeIgnoreCaseAndSubjectIdNot(
            String subjectCode, Long subjectId);

    List<Subject> findBySchoolClassClassId(Long classId);

    List<Subject> findByTeacherTeacherId(Long teacherId);

    List<Subject> findByStatus(String status);
}
