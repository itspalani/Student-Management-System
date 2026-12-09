
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.HomeworkRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.*;
import com.example.student_management_system.repository.*;

@Service
@Transactional
public class HomeworkService {

    private final HomeworkRepository homeworkRepository;
    private final SchoolClassRepository classRepository;
    private final ClassSectionRepository sectionRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;

    public HomeworkService(
            HomeworkRepository homeworkRepository,
            SchoolClassRepository classRepository,
            ClassSectionRepository sectionRepository,
            SubjectRepository subjectRepository,
            TeacherRepository teacherRepository) {

        this.homeworkRepository = homeworkRepository;
        this.classRepository = classRepository;
        this.sectionRepository = sectionRepository;
        this.subjectRepository = subjectRepository;
        this.teacherRepository = teacherRepository;
    }

    // CREATE HOMEWORK
    public Homework createHomework(
            HomeworkRequest request,
            String email,
            boolean isAdmin) {

        validateDates(request);

        SchoolClass schoolClass = getActiveClass(request.getClassId());
        ClassSection section = getActiveSection(request.getSectionId());
        Subject subject = getActiveSubject(request.getSubjectId());

        validateClassAndSection(schoolClass, section, subject);

        Homework homework = new Homework();

        homework.setTitle(request.getTitle().trim());
        homework.setDescription(request.getDescription());
        homework.setAssignedDate(request.getAssignedDate());
        homework.setDueDate(request.getDueDate());
        homework.setSchoolClass(schoolClass);
        homework.setClassSection(section);
        homework.setSubject(subject);

        if (!isAdmin) {
            Teacher teacher = getActiveTeacherByEmail(email);
            homework.setTeacher(teacher);
        }

        homework.setStatus("ACTIVE");

        return homeworkRepository.save(homework);
    }

    // GET ALL HOMEWORK
    @Transactional(readOnly = true)
    public List<Homework> getAllHomework() {
        return homeworkRepository.findAll();
    }

    // GET ACTIVE HOMEWORK
    @Transactional(readOnly = true)
    public List<Homework> getActiveHomework() {
        return homeworkRepository.findByStatus("ACTIVE");
    }

    // GET HOMEWORK BY ID
    @Transactional(readOnly = true)
    public Homework getHomeworkById(Long id) {

        return homeworkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Homework not found with ID: " + id));
    }

    // GET HOMEWORK BY CLASS
    @Transactional(readOnly = true)
    public List<Homework> getHomeworkByClass(Long classId) {

        if (!classRepository.existsById(classId)) {
            throw new ResourceNotFoundException(
                    "Class not found with ID: " + classId);
        }

        return homeworkRepository.findBySchoolClassClassId(classId);
    }

    // GET HOMEWORK BY SECTION
    @Transactional(readOnly = true)
    public List<Homework> getHomeworkBySection(Long sectionId) {

        if (!sectionRepository.existsById(sectionId)) {
            throw new ResourceNotFoundException(
                    "Section not found with ID: " + sectionId);
        }

        return homeworkRepository.findByClassSectionSectionId(sectionId);
    }

    // GET HOMEWORK BY TEACHER
    @Transactional(readOnly = true)
    public List<Homework> getHomeworkByTeacher(Long teacherId) {

        if (!teacherRepository.existsById(teacherId)) {
            throw new ResourceNotFoundException(
                    "Teacher not found with ID: " + teacherId);
        }

        return homeworkRepository.findByTeacherTeacherId(teacherId);
    }

    // UPDATE HOMEWORK - TEACHER
    public Homework updateHomework(
            Long id,
            HomeworkRequest request,
            String email) {

        Homework homework = getHomeworkById(id);

        Teacher teacher = getActiveTeacherByEmail(email);

        if (homework.getTeacher() == null
                || !homework.getTeacher().getTeacherId()
                        .equals(teacher.getTeacherId())) {

            throw new BadRequestException(
                    "You cannot update another teacher's homework");
        }

        updateHomeworkDetails(homework, request);

        return homeworkRepository.save(homework);
    }

    // UPDATE HOMEWORK - ADMIN
    public Homework updateHomeworkAsAdmin(
            Long id,
            HomeworkRequest request) {

        Homework homework = getHomeworkById(id);

        updateHomeworkDetails(homework, request);

        return homeworkRepository.save(homework);
    }

    // DELETE HOMEWORK
    public void deleteHomework(
            Long id,
            String email,
            boolean isAdmin) {

        Homework homework = getHomeworkById(id);

        if (!isAdmin) {

            Teacher teacher = getActiveTeacherByEmail(email);

            if (homework.getTeacher() == null
                    || !homework.getTeacher().getTeacherId()
                            .equals(teacher.getTeacherId())) {

                throw new BadRequestException(
                        "You cannot delete another teacher's homework");
            }
        }

        homework.setStatus("INACTIVE");
        homeworkRepository.save(homework);
    }

    // UPDATE HOMEWORK DETAILS
    private void updateHomeworkDetails(
            Homework homework,
            HomeworkRequest request) {

        validateDates(request);

        SchoolClass schoolClass = getActiveClass(request.getClassId());
        ClassSection section = getActiveSection(request.getSectionId());
        Subject subject = getActiveSubject(request.getSubjectId());

        validateClassAndSection(schoolClass, section, subject);

        homework.setTitle(request.getTitle().trim());
        homework.setDescription(request.getDescription());
        homework.setAssignedDate(request.getAssignedDate());
        homework.setDueDate(request.getDueDate());
        homework.setSchoolClass(schoolClass);
        homework.setClassSection(section);
        homework.setSubject(subject);
    }

    // VALIDATE DATES
    private void validateDates(HomeworkRequest request) {

        if (request.getDueDate().isBefore(request.getAssignedDate())) {
            throw new BadRequestException(
                    "Due date cannot be before assigned date");
        }
    }

    // VALIDATE CLASS, SECTION AND SUBJECT
    private void validateClassAndSection(
            SchoolClass schoolClass,
            ClassSection section,
            Subject subject) {

        if (!section.getSchoolClass().getClassId()
                .equals(schoolClass.getClassId())) {

            throw new BadRequestException(
                    "Section does not belong to selected class");
        }

        if (!subject.getSchoolClass().getClassId()
                .equals(schoolClass.getClassId())) {

            throw new BadRequestException(
                    "Subject does not belong to selected class");
        }
    }

    // GET ACTIVE CLASS
    private SchoolClass getActiveClass(Long classId) {

        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found with ID: " + classId));

        if (!"ACTIVE".equalsIgnoreCase(schoolClass.getStatus())) {
            throw new BadRequestException("Selected class is inactive");
        }

        return schoolClass;
    }

    // GET ACTIVE SECTION
    private ClassSection getActiveSection(Long sectionId) {

        ClassSection section = sectionRepository.findById(sectionId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Section not found with ID: " + sectionId));

        if (!"ACTIVE".equalsIgnoreCase(section.getStatus())) {
            throw new BadRequestException("Selected section is inactive");
        }

        return section;
    }

    // GET ACTIVE SUBJECT
    private Subject getActiveSubject(Long subjectId) {

        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Subject not found with ID: " + subjectId));

        if (!"ACTIVE".equalsIgnoreCase(subject.getStatus())) {
            throw new BadRequestException("Selected subject is inactive");
        }

        return subject;
    }

    // GET TEACHER BY LOGIN EMAIL
    private Teacher getActiveTeacherByEmail(String email) {

        Teacher teacher = teacherRepository.findByLoginEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Teacher not found"));

        if (!"ACTIVE".equalsIgnoreCase(teacher.getEmploymentStatus())) {
            throw new BadRequestException("Teacher account is inactive");
        }

        return teacher;
    }
}
