
package com.example.student_management_system.service;

import java.time.DayOfWeek;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.TimetableRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.*;
import com.example.student_management_system.repository.*;

@Service
@Transactional
public class TimetableService {

    private final TimetableRepository timetableRepository;
    private final SchoolClassRepository classRepository;
    private final ClassSectionRepository sectionRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;

    public TimetableService(
            TimetableRepository timetableRepository,
            SchoolClassRepository classRepository,
            ClassSectionRepository sectionRepository,
            SubjectRepository subjectRepository,
            TeacherRepository teacherRepository) {

        this.timetableRepository = timetableRepository;
        this.classRepository = classRepository;
        this.sectionRepository = sectionRepository;
        this.subjectRepository = subjectRepository;
        this.teacherRepository = teacherRepository;
    }

    // CREATE TIMETABLE
    public Timetable createTimetable(TimetableRequest request) {

        validateTime(request);

        SchoolClass schoolClass = getActiveClass(request.getClassId());
        ClassSection section = getActiveSection(request.getSectionId());
        Subject subject = getActiveSubject(request.getSubjectId());
        Teacher teacher = getActiveTeacher(request.getTeacherId());

        validateClassAndSection(schoolClass, section);
        validateSubjectClass(subject, schoolClass);

        checkSectionTimeConflict(
                section.getSectionId(),
                request.getDayOfWeek(),
                request.getStartTime(),
                request.getEndTime(),
                null
        );

        checkTeacherTimeConflict(
                teacher.getTeacherId(),
                request.getDayOfWeek(),
                request.getStartTime(),
                request.getEndTime(),
                null
        );

        Timetable timetable = new Timetable();

        timetable.setSchoolClass(schoolClass);
        timetable.setClassSection(section);
        timetable.setSubject(subject);
        timetable.setTeacher(teacher);
        timetable.setDayOfWeek(request.getDayOfWeek());
        timetable.setStartTime(request.getStartTime());
        timetable.setEndTime(request.getEndTime());
        timetable.setRoomNumber(request.getRoomNumber());

        return timetableRepository.save(timetable);
    }

    // GET ALL
    @Transactional(readOnly = true)
    public List<Timetable> getAllTimetables() {
        return timetableRepository.findAll();
    }

    // GET BY ID
    @Transactional(readOnly = true)
    public Timetable getTimetableById(Long id) {

        return timetableRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Timetable not found with ID: " + id));
    }

    // GET BY CLASS
    @Transactional(readOnly = true)
    public List<Timetable> getTimetableByClass(Long classId) {

        if (!classRepository.existsById(classId)) {
            throw new ResourceNotFoundException(
                    "Class not found with ID: " + classId);
        }

        return timetableRepository.findBySchoolClassClassId(classId);
    }

    // GET BY SECTION
    @Transactional(readOnly = true)
    public List<Timetable> getTimetableBySection(Long sectionId) {

        if (!sectionRepository.existsById(sectionId)) {
            throw new ResourceNotFoundException(
                    "Section not found with ID: " + sectionId);
        }

        return timetableRepository.findByClassSectionSectionId(sectionId);
    }

    // GET BY TEACHER
    @Transactional(readOnly = true)
    public List<Timetable> getTimetableByTeacher(Long teacherId) {

        if (!teacherRepository.existsById(teacherId)) {
            throw new ResourceNotFoundException(
                    "Teacher not found with ID: " + teacherId);
        }

        return timetableRepository.findByTeacherTeacherId(teacherId);
    }

    // GET BY DAY
    @Transactional(readOnly = true)
    public List<Timetable> getTimetableByDay(DayOfWeek day) {

        return timetableRepository.findByDayOfWeek(day);
    }

    // UPDATE TIMETABLE
    public Timetable updateTimetable(
            Long id, TimetableRequest request) {

        Timetable timetable = getTimetableById(id);

        validateTime(request);

        SchoolClass schoolClass = getActiveClass(request.getClassId());
        ClassSection section = getActiveSection(request.getSectionId());
        Subject subject = getActiveSubject(request.getSubjectId());
        Teacher teacher = getActiveTeacher(request.getTeacherId());

        validateClassAndSection(schoolClass, section);
        validateSubjectClass(subject, schoolClass);

        checkSectionTimeConflict(
                section.getSectionId(),
                request.getDayOfWeek(),
                request.getStartTime(),
                request.getEndTime(),
                id
        );

        checkTeacherTimeConflict(
                teacher.getTeacherId(),
                request.getDayOfWeek(),
                request.getStartTime(),
                request.getEndTime(),
                id
        );

        timetable.setSchoolClass(schoolClass);
        timetable.setClassSection(section);
        timetable.setSubject(subject);
        timetable.setTeacher(teacher);
        timetable.setDayOfWeek(request.getDayOfWeek());
        timetable.setStartTime(request.getStartTime());
        timetable.setEndTime(request.getEndTime());
        timetable.setRoomNumber(request.getRoomNumber());

        return timetableRepository.save(timetable);
    }

    // DELETE TIMETABLE
    public void deleteTimetable(Long id) {

        Timetable timetable = getTimetableById(id);
        timetableRepository.delete(timetable);
    }

    // VALIDATE TIME
    private void validateTime(TimetableRequest request) {

        if (!request.getEndTime().isAfter(request.getStartTime())) {
            throw new BadRequestException(
                    "End time must be after start time");
        }
    }

    // VALIDATE CLASS AND SECTION
    private void validateClassAndSection(
            SchoolClass schoolClass, ClassSection section) {

        if (!section.getSchoolClass().getClassId()
                .equals(schoolClass.getClassId())) {

            throw new BadRequestException(
                    "Selected section does not belong to selected class");
        }
    }

    // VALIDATE SUBJECT CLASS
    private void validateSubjectClass(
            Subject subject, SchoolClass schoolClass) {

        if (subject.getSchoolClass() == null
                || !subject.getSchoolClass().getClassId()
                .equals(schoolClass.getClassId())) {

            throw new BadRequestException(
                    "Selected subject does not belong to selected class");
        }
    }

    // SECTION TIME CONFLICT
    private void checkSectionTimeConflict(
            Long sectionId,
            DayOfWeek day,
            java.time.LocalTime start,
            java.time.LocalTime end,
            Long excludeId) {

        List<Timetable> existingList =
                timetableRepository
                .findByClassSectionSectionIdAndDayOfWeek(sectionId, day);

        for (Timetable existing : existingList) {

            if (excludeId != null
                    && existing.getTimetableId().equals(excludeId)) {
                continue;
            }

            if (existing.getStartTime().isBefore(end)
                    && start.isBefore(existing.getEndTime())) {

                throw new BadRequestException(
                        "Section already has a class during this time");
            }
        }
    }

    // TEACHER TIME CONFLICT
    private void checkTeacherTimeConflict(
            Long teacherId,
            DayOfWeek day,
            java.time.LocalTime start,
            java.time.LocalTime end,
            Long excludeId) {

        List<Timetable> existingList =
                timetableRepository
                .findByTeacherTeacherIdAndDayOfWeek(teacherId, day);

        for (Timetable existing : existingList) {

            if (excludeId != null
                    && existing.getTimetableId().equals(excludeId)) {
                continue;
            }

            if (existing.getStartTime().isBefore(end)
                    && start.isBefore(existing.getEndTime())) {

                throw new BadRequestException(
                        "Teacher already has a class during this time");
            }
        }
    }

    // GET ACTIVE CLASS
    private SchoolClass getActiveClass(Long id) {

        SchoolClass schoolClass = classRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found with ID: " + id));

        if (!"ACTIVE".equalsIgnoreCase(schoolClass.getStatus())) {
            throw new BadRequestException("Selected class is inactive");
        }

        return schoolClass;
    }

    // GET ACTIVE SECTION
    private ClassSection getActiveSection(Long id) {

        ClassSection section = sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Section not found with ID: " + id));

        if (!"ACTIVE".equalsIgnoreCase(section.getStatus())) {
            throw new BadRequestException("Selected section is inactive");
        }

        return section;
    }

    // GET ACTIVE SUBJECT
    private Subject getActiveSubject(Long id) {

        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Subject not found with ID: " + id));

        if (!"ACTIVE".equalsIgnoreCase(subject.getStatus())) {
            throw new BadRequestException("Selected subject is inactive");
        }

        return subject;
    }

    // GET ACTIVE TEACHER
    private Teacher getActiveTeacher(Long id) {

        Teacher teacher = teacherRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Teacher not found with ID: " + id));

        if (!"ACTIVE".equalsIgnoreCase(
                teacher.getEmploymentStatus())) {

            throw new BadRequestException("Selected teacher is inactive");
        }

        return teacher;
    }
}
