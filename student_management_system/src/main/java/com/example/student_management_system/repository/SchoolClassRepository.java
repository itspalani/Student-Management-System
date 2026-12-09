
package com.example.student_management_system.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.SchoolClass;

public interface SchoolClassRepository
        extends JpaRepository<SchoolClass, Long> {

    boolean existsByClassNameIgnoreCase(String className);

    boolean existsByClassNameIgnoreCaseAndClassIdNot(
            String className, Long classId);

    List<SchoolClass> findByStatus(String status);
}
