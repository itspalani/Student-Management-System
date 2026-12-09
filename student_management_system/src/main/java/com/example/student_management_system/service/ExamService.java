
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.ExamRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.Exam;
import com.example.student_management_system.model.SchoolClass;
import com.example.student_management_system.repository.ExamRepository;
import com.example.student_management_system.repository.SchoolClassRepository;

@Service
@Transactional
public class ExamService {

    private final ExamRepository examRepository;
    private final SchoolClassRepository classRepository;

    public ExamService(
            ExamRepository examRepository,
            SchoolClassRepository classRepository) {

        this.examRepository = examRepository;
        this.classRepository = classRepository;
    }

    // CREATE EXAM
    public Exam createExam(ExamRequest request) {

        validateDates(request);

        SchoolClass schoolClass = getActiveClass(request.getClassId());

        checkDuplicateExam(
                request.getExamName(),
                request.getAcademicYear(),
                request.getClassId()
        );

        Exam exam = new Exam();

        exam.setExamName(request.getExamName().trim());
        exam.setExamType(request.getExamType());
        exam.setStartDate(request.getStartDate());
        exam.setEndDate(request.getEndDate());
        exam.setAcademicYear(request.getAcademicYear().trim());
        exam.setSchoolClass(schoolClass);
        exam.setStatus("UPCOMING");

        return examRepository.save(exam);
    }

    // GET ALL EXAMS
    @Transactional(readOnly = true)
    public List<Exam> getAllExams() {
        return examRepository.findAll();
    }

    // GET ACTIVE EXAMS
    @Transactional(readOnly = true)
    public List<Exam> getActiveExams() {
        return examRepository.findByStatus("UPCOMING");
    }

    // GET EXAM BY ID
    @Transactional(readOnly = true)
    public Exam getExamById(Long id) {

        return examRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Exam not found with ID: " + id));
    }

    // GET EXAMS BY CLASS
    @Transactional(readOnly = true)
    public List<Exam> getExamsByClass(Long classId) {

        if (!classRepository.existsById(classId)) {
            throw new ResourceNotFoundException(
                    "Class not found with ID: " + classId);
        }

        return examRepository.findBySchoolClassClassId(classId);
    }

    // GET EXAMS BY ACADEMIC YEAR
    @Transactional(readOnly = true)
    public List<Exam> getExamsByAcademicYear(String academicYear) {

        return examRepository.findByAcademicYear(academicYear);
    }

    // UPDATE EXAM
    public Exam updateExam(Long id, ExamRequest request) {

        Exam exam = getExamById(id);

        if ("CANCELLED".equalsIgnoreCase(exam.getStatus())) {
            throw new BadRequestException(
                    "Cancelled exam cannot be updated");
        }

        validateDates(request);

        SchoolClass schoolClass = getActiveClass(request.getClassId());

        boolean duplicate = examRepository
                .existsByExamNameIgnoreCaseAndAcademicYearAndSchoolClassClassIdAndExamIdNot(
                        request.getExamName().trim(),
                        request.getAcademicYear().trim(),
                        request.getClassId(),
                        id
                );

        if (duplicate) {
            throw new DuplicateResourceException(
                    "Exam already exists for this class and academic year");
        }

        exam.setExamName(request.getExamName().trim());
        exam.setExamType(request.getExamType());
        exam.setStartDate(request.getStartDate());
        exam.setEndDate(request.getEndDate());
        exam.setAcademicYear(request.getAcademicYear().trim());
        exam.setSchoolClass(schoolClass);

        return examRepository.save(exam);
    }

    // CANCEL EXAM
    public Exam cancelExam(Long id) {

        Exam exam = getExamById(id);

        exam.setStatus("CANCELLED");

        return examRepository.save(exam);
    }

    // VALIDATE EXAM DATES
    private void validateDates(ExamRequest request) {

        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new BadRequestException(
                    "End date cannot be before start date");
        }
    }

    // CHECK DUPLICATE EXAM
    private void checkDuplicateExam(
            String examName,
            String academicYear,
            Long classId) {

        boolean exists = examRepository
                .existsByExamNameIgnoreCaseAndAcademicYearAndSchoolClassClassId(
                        examName.trim(),
                        academicYear.trim(),
                        classId
                );

        if (exists) {
            throw new DuplicateResourceException(
                    "Exam already exists for this class and academic year");
        }
    }

    // GET ACTIVE CLASS
    private SchoolClass getActiveClass(Long classId) {

        SchoolClass schoolClass = classRepository.findById(classId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Class not found with ID: " + classId));

        if (!"ACTIVE".equalsIgnoreCase(schoolClass.getStatus())) {
            throw new BadRequestException(
                    "Selected class is inactive");
        }

        return schoolClass;
    }
}
