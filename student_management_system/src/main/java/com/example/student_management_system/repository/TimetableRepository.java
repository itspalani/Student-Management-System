
package com.example.student_management_system.repository;

import java.time.DayOfWeek;
import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.example.student_management_system.model.Timetable;

public interface TimetableRepository extends JpaRepository<Timetable, Long> {

    List<Timetable> findBySchoolClassClassId(Long classId);

    List<Timetable> findByClassSectionSectionId(Long sectionId);

    List<Timetable> findByTeacherTeacherId(Long teacherId);

    List<Timetable> findByDayOfWeek(DayOfWeek dayOfWeek);

    List<Timetable> findByClassSectionSectionIdAndDayOfWeek(
            Long sectionId, DayOfWeek dayOfWeek);

    List<Timetable> findByTeacherTeacherIdAndDayOfWeek(
            Long teacherId, DayOfWeek dayOfWeek);
}
