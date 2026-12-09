
package com.example.student_management_system.repository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Teacher;

public interface TeacherRepository
        extends JpaRepository<Teacher, Long> {

    boolean existsByEmployeeNumber(String employeeNumber);

    boolean existsByLoginEmail(String loginEmail);

    boolean existsByEmployeeNumberAndTeacherIdNot(
            String employeeNumber,
            Long teacherId);

    boolean existsByLoginEmailAndTeacherIdNot(
            String loginEmail,
            Long teacherId);

    Optional<Teacher> findByLoginEmail(String loginEmail);
}
