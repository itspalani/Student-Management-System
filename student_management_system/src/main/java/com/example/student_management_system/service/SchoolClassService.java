
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.SchoolClassRequest;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.SchoolClass;
import com.example.student_management_system.repository.SchoolClassRepository;

@Service
@Transactional
public class SchoolClassService {

    private final SchoolClassRepository schoolClassRepository;

    public SchoolClassService(SchoolClassRepository schoolClassRepository) {
        this.schoolClassRepository = schoolClassRepository;
    }

    // Add Class
    public SchoolClass createClass(SchoolClassRequest request) {

        String className = request.getClassName().trim();

        if (schoolClassRepository.existsByClassNameIgnoreCase(className)) {
            throw new DuplicateResourceException(
                    "Class already exists: " + className);
        }

        SchoolClass schoolClass = new SchoolClass();

        schoolClass.setClassName(className);
        schoolClass.setDescription(request.getDescription());
        schoolClass.setStatus("ACTIVE");

        return schoolClassRepository.save(schoolClass);
    }

    // Get All Classes
    @Transactional(readOnly = true)
    public List<SchoolClass> getAllClasses() {
        return schoolClassRepository.findAll();
    }

    // Get Active Classes
    @Transactional(readOnly = true)
    public List<SchoolClass> getActiveClasses() {
        return schoolClassRepository.findByStatus("ACTIVE");
    }

    // Get Class By ID
    @Transactional(readOnly = true)
    public SchoolClass getClassById(Long id) {

        return schoolClassRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found with ID: " + id));
    }

    // Update Class
    public SchoolClass updateClass(
            Long id, SchoolClassRequest request) {

        SchoolClass schoolClass = getClassById(id);

        String className = request.getClassName().trim();

        if (schoolClassRepository
                .existsByClassNameIgnoreCaseAndClassIdNot(
                        className, id)) {

            throw new DuplicateResourceException(
                    "Class name already exists: " + className);
        }

        schoolClass.setClassName(className);
        schoolClass.setDescription(request.getDescription());

        return schoolClassRepository.save(schoolClass);
    }

    // Activate / Deactivate Class
    public SchoolClass updateClassStatus(Long id, boolean active) {

        SchoolClass schoolClass = getClassById(id);

        schoolClass.setStatus(active ? "ACTIVE" : "INACTIVE");

        return schoolClassRepository.save(schoolClass);
    }

    // Soft Delete Class
    public void deleteClass(Long id) {

        SchoolClass schoolClass = getClassById(id);

        schoolClass.setStatus("INACTIVE");

        schoolClassRepository.save(schoolClass);
    }
}
