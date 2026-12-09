
package com.example.student_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Homework;

public interface HomeworkRepository extends JpaRepository<Homework, Long> {

    List<Homework> findBySchoolClassClassId(Long classId);

    List<Homework> findByClassSectionSectionId(Long sectionId);

    List<Homework> findBySubjectSubjectId(Long subjectId);

    List<Homework> findByTeacherTeacherId(Long teacherId);

    List<Homework> findByStatus(String status);

    List<Homework> findBySchoolClassClassIdAndClassSectionSectionId(
            Long classId, Long sectionId);
}
