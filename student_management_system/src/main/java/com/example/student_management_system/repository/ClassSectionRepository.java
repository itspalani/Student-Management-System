
package com.example.student_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.ClassSection;

public interface ClassSectionRepository
        extends JpaRepository<ClassSection, Long> {

    List<ClassSection> findBySchoolClassClassId(Long classId);

    List<ClassSection> findByClassTeacherTeacherId(Long teacherId);

    List<ClassSection> findByStatus(String status);

    boolean existsBySectionNameIgnoreCaseAndSchoolClassClassId(
            String sectionName, Long classId);

    boolean existsBySectionNameIgnoreCaseAndSchoolClassClassIdAndSectionIdNot(
            String sectionName, Long classId, Long sectionId);
}
