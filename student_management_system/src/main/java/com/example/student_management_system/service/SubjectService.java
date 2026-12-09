
package com.example.student_management_system.service;

import java.util.List;
import java.util.Locale;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.SubjectRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.SchoolClass;
import com.example.student_management_system.model.Subject;
import com.example.student_management_system.model.Teacher;
import com.example.student_management_system.repository.SchoolClassRepository;
import com.example.student_management_system.repository.SubjectRepository;
import com.example.student_management_system.repository.TeacherRepository;

@Service
@Transactional
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final SchoolClassRepository classRepository;
    private final TeacherRepository teacherRepository;

    public SubjectService(
            SubjectRepository subjectRepository,
            SchoolClassRepository classRepository,
            TeacherRepository teacherRepository) {

        this.subjectRepository = subjectRepository;
        this.classRepository = classRepository;
        this.teacherRepository = teacherRepository;
    }

    // CREATE SUBJECT
    public Subject createSubject(SubjectRequest request) {

        String subjectCode = request.getSubjectCode()
                .trim().toUpperCase(Locale.ROOT);

        checkSubjectCode(subjectCode);

        SchoolClass schoolClass = getActiveClass(request.getClassId());

        Teacher teacher = getActiveTeacher(request.getTeacherId());

        Subject subject = new Subject();

        subject.setSubjectCode(subjectCode);
        subject.setSubjectName(request.getSubjectName().trim());
        subject.setDescription(request.getDescription());
        subject.setSchoolClass(schoolClass);
        subject.setTeacher(teacher);
        subject.setStatus("ACTIVE");

        return subjectRepository.save(subject);
    }

    // GET ALL SUBJECTS
    @Transactional(readOnly = true)
    public List<Subject> getAllSubjects() {
        return subjectRepository.findAll();
    }

    // GET ACTIVE SUBJECTS
    @Transactional(readOnly = true)
    public List<Subject> getActiveSubjects() {
        return subjectRepository.findByStatus("ACTIVE");
    }

    // GET SUBJECT BY ID
    @Transactional(readOnly = true)
    public Subject getSubjectById(Long id) {

        return subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Subject not found with ID: " + id));
    }

    // GET SUBJECTS BY CLASS
    @Transactional(readOnly = true)
    public List<Subject> getSubjectsByClass(Long classId) {

        if (!classRepository.existsById(classId)) {
            throw new ResourceNotFoundException(
                    "Class not found with ID: " + classId);
        }

        return subjectRepository.findBySchoolClassClassId(classId);
    }

    // GET SUBJECTS BY TEACHER
    @Transactional(readOnly = true)
    public List<Subject> getSubjectsByTeacher(Long teacherId) {

        if (!teacherRepository.existsById(teacherId)) {
            throw new ResourceNotFoundException(
                    "Teacher not found with ID: " + teacherId);
        }

        return subjectRepository.findByTeacherTeacherId(teacherId);
    }

    // UPDATE SUBJECT
    public Subject updateSubject(Long id, SubjectRequest request) {

        Subject subject = getSubjectById(id);

        String subjectCode = request.getSubjectCode()
                .trim().toUpperCase(Locale.ROOT);

        if (subjectRepository.existsBySubjectCodeIgnoreCaseAndSubjectIdNot(
                subjectCode, id)) {

            throw new DuplicateResourceException(
                    "Subject code already exists");
        }

        SchoolClass schoolClass = getActiveClass(request.getClassId());

        Teacher teacher = getActiveTeacher(request.getTeacherId());

        subject.setSubjectCode(subjectCode);
        subject.setSubjectName(request.getSubjectName().trim());
        subject.setDescription(request.getDescription());
        subject.setSchoolClass(schoolClass);
        subject.setTeacher(teacher);

        return subjectRepository.save(subject);
    }

    // ACTIVATE / DEACTIVATE SUBJECT
    public Subject updateSubjectStatus(Long id, boolean active) {

        Subject subject = getSubjectById(id);

        if (active && !"ACTIVE".equalsIgnoreCase(
                subject.getSchoolClass().getStatus())) {

            throw new BadRequestException(
                    "Cannot activate subject because its class is inactive");
        }

        subject.setStatus(active ? "ACTIVE" : "INACTIVE");

        return subjectRepository.save(subject);
    }

    // SOFT DELETE SUBJECT
    public void deleteSubject(Long id) {

        Subject subject = getSubjectById(id);
        subject.setStatus("INACTIVE");

        subjectRepository.save(subject);
    }

    // CHECK SUBJECT CODE
    private void checkSubjectCode(String subjectCode) {

        if (subjectRepository.existsBySubjectCodeIgnoreCase(subjectCode)) {
            throw new DuplicateResourceException(
                    "Subject code already exists");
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

    // GET ACTIVE TEACHER (OPTIONAL)
    private Teacher getActiveTeacher(Long teacherId) {

        if (teacherId == null) {
            return null;
        }

        Teacher teacher = teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Teacher not found with ID: " + teacherId));

        if (!"ACTIVE".equalsIgnoreCase(teacher.getEmploymentStatus())) {
            throw new BadRequestException("Selected teacher is inactive");
        }

        return teacher;
    }
}
