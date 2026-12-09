
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.ClassSectionRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.ClassSection;
import com.example.student_management_system.model.SchoolClass;
import com.example.student_management_system.model.Teacher;
import com.example.student_management_system.repository.ClassSectionRepository;
import com.example.student_management_system.repository.SchoolClassRepository;
import com.example.student_management_system.repository.TeacherRepository;

@Service
@Transactional
public class ClassSectionService {

    private final ClassSectionRepository sectionRepository;
    private final SchoolClassRepository classRepository;
    private final TeacherRepository teacherRepository;

    public ClassSectionService(
            ClassSectionRepository sectionRepository,
            SchoolClassRepository classRepository,
            TeacherRepository teacherRepository) {

        this.sectionRepository = sectionRepository;
        this.classRepository = classRepository;
        this.teacherRepository = teacherRepository;
    }

    // Add Section
    public ClassSection createSection(ClassSectionRequest request) {

        String sectionName = request.getSectionName().trim();

        SchoolClass schoolClass = getActiveClass(request.getClassId());

        checkDuplicate(sectionName, request.getClassId(), null);

        ClassSection section = new ClassSection();

        section.setSectionName(sectionName);
        section.setSchoolClass(schoolClass);
        section.setStatus("ACTIVE");

        if (request.getTeacherId() != null) {
            Teacher teacher = getActiveTeacher(request.getTeacherId());
            section.setClassTeacher(teacher);
        }

        return sectionRepository.save(section);
    }

    // Get All Sections
    @Transactional(readOnly = true)
    public List<ClassSection> getAllSections() {
        return sectionRepository.findAll();
    }

    // Get Active Sections
    @Transactional(readOnly = true)
    public List<ClassSection> getActiveSections() {
        return sectionRepository.findByStatus("ACTIVE");
    }

    // Get Section By ID
    @Transactional(readOnly = true)
    public ClassSection getSectionById(Long id) {

        return sectionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Section not found with ID: " + id));
    }

    // Get Sections By Class
    @Transactional(readOnly = true)
    public List<ClassSection> getSectionsByClass(Long classId) {

        getClassById(classId);

        return sectionRepository.findBySchoolClassClassId(classId);
    }

    // Get Sections By Teacher
    @Transactional(readOnly = true)
    public List<ClassSection> getSectionsByTeacher(Long teacherId) {

        getTeacherById(teacherId);

        return sectionRepository.findByClassTeacherTeacherId(teacherId);
    }

    // Update Section
    public ClassSection updateSection(
            Long id, ClassSectionRequest request) {

        ClassSection section = getSectionById(id);

        String sectionName = request.getSectionName().trim();

        SchoolClass schoolClass = getActiveClass(request.getClassId());

        checkDuplicate(sectionName, request.getClassId(), id);

        section.setSectionName(sectionName);
        section.setSchoolClass(schoolClass);

        if (request.getTeacherId() != null) {
            Teacher teacher = getActiveTeacher(request.getTeacherId());
            section.setClassTeacher(teacher);
        } else {
            section.setClassTeacher(null);
        }

        return sectionRepository.save(section);
    }

    // Activate / Deactivate Section
    public ClassSection updateSectionStatus(Long id, boolean active) {

        ClassSection section = getSectionById(id);

        if (active && !"ACTIVE".equals(section.getSchoolClass().getStatus())) {
            throw new BadRequestException(
                    "Cannot activate section because its class is inactive");
        }

        section.setStatus(active ? "ACTIVE" : "INACTIVE");

        return sectionRepository.save(section);
    }

    // Soft Delete Section
    public void deleteSection(Long id) {

        ClassSection section = getSectionById(id);
        section.setStatus("INACTIVE");

        sectionRepository.save(section);
    }

    // Validate Class
    private SchoolClass getClassById(Long classId) {

        return classRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found with ID: " + classId));
    }

    private SchoolClass getActiveClass(Long classId) {

        SchoolClass schoolClass = getClassById(classId);

        if (!"ACTIVE".equals(schoolClass.getStatus())) {
            throw new IllegalStateException(
                    "Cannot assign section to an inactive class");
        }

        return schoolClass;
    }

    // Validate Teacher
    private Teacher getTeacherById(Long teacherId) {

        return teacherRepository.findById(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Teacher not found with ID: " + teacherId));
    }

    private Teacher getActiveTeacher(Long teacherId) {

        Teacher teacher = getTeacherById(teacherId);

        if (!"ACTIVE".equals(teacher.getEmploymentStatus())) {
            throw new BadRequestException(
                    "Cannot assign an inactive teacher");
        }

        return teacher;
    }

    // Duplicate Validation
    private void checkDuplicate(
            String sectionName, Long classId, Long sectionId) {

        boolean exists;

        if (sectionId == null) {
            exists = sectionRepository
                    .existsBySectionNameIgnoreCaseAndSchoolClassClassId(
                            sectionName, classId);
        } else {
            exists = sectionRepository
                    .existsBySectionNameIgnoreCaseAndSchoolClassClassIdAndSectionIdNot(
                            sectionName, classId, sectionId);
        }

        if (exists) {
            throw new BadRequestException(
                    "Section already exists in this class: " + sectionName);
        }
    }
}
