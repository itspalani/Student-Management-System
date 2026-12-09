
package com.example.student_management_system.service;

import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.example.student_management_system.dto.ExamMarkRequest;
import com.example.student_management_system.exception.BadRequestException;
import com.example.student_management_system.exception.DuplicateResourceException;
import com.example.student_management_system.exception.ResourceNotFoundException;
import com.example.student_management_system.model.Exam;
import com.example.student_management_system.model.ExamMark;
import com.example.student_management_system.model.Student;
import com.example.student_management_system.model.Subject;
import com.example.student_management_system.repository.ExamMarkRepository;
import com.example.student_management_system.repository.ExamRepository;
import com.example.student_management_system.repository.StudentRepository;
import com.example.student_management_system.repository.SubjectRepository;

@Service
@Transactional
public class ExamMarkService {

    private final ExamMarkRepository markRepository;
    private final StudentRepository studentRepository;
    private final ExamRepository examRepository;
    private final SubjectRepository subjectRepository;

    public ExamMarkService(
            ExamMarkRepository markRepository,
            StudentRepository studentRepository,
            ExamRepository examRepository,
            SubjectRepository subjectRepository) {

        this.markRepository = markRepository;
        this.studentRepository = studentRepository;
        this.examRepository = examRepository;
        this.subjectRepository = subjectRepository;
    }

    // CREATE MARK
    public ExamMark createMark(ExamMarkRequest request) {

        validateMarks(request);

        Student student = getActiveStudent(request.getStudentId());
        Exam exam = getActiveExam(request.getExamId());
        Subject subject = getActiveSubject(request.getSubjectId());

        validateClassMatch(student, exam, subject);

        boolean exists = markRepository
                .existsByStudentStudentIdAndExamExamIdAndSubjectSubjectId(
                        student.getStudentId(),
                        exam.getExamId(),
                        subject.getSubjectId());

        if (exists) {
            throw new DuplicateResourceException(
                    "Mark already exists for this student, exam and subject");
        }

        ExamMark mark = new ExamMark();

        mark.setStudent(student);
        mark.setExam(exam);
        mark.setSubject(subject);
        mark.setTotalMarks(request.getTotalMarks());
        mark.setObtainedMarks(request.getObtainedMarks());
        mark.setGrade(request.getGrade());
        mark.setRemarks(request.getRemarks());
        mark.setPublishedDate(request.getPublishedDate());

        return markRepository.save(mark);
    }

    // GET ALL MARKS
    @Transactional(readOnly = true)
    public List<ExamMark> getAllMarks() {
        return markRepository.findAll();
    }

    // GET MARK BY ID
    @Transactional(readOnly = true)
    public ExamMark getMarkById(Long id) {

        return markRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Exam mark not found with ID: " + id));
    }

    // GET MARKS BY STUDENT
    @Transactional(readOnly = true)
    public List<ExamMark> getMarksByStudent(Long studentId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException(
                    "Student not found with ID: " + studentId);
        }

        return markRepository.findByStudentStudentId(studentId);
    }

    // GET MARKS BY EXAM
    @Transactional(readOnly = true)
    public List<ExamMark> getMarksByExam(Long examId) {

        if (!examRepository.existsById(examId)) {
            throw new ResourceNotFoundException(
                    "Exam not found with ID: " + examId);
        }

        return markRepository.findByExamExamId(examId);
    }

    // GET STUDENT MARKS FOR AN EXAM
    @Transactional(readOnly = true)
    public List<ExamMark> getStudentExamMarks(
            Long studentId, Long examId) {

        if (!studentRepository.existsById(studentId)) {
            throw new ResourceNotFoundException(
                    "Student not found with ID: " + studentId);
        }

        if (!examRepository.existsById(examId)) {
            throw new ResourceNotFoundException(
                    "Exam not found with ID: " + examId);
        }

        return markRepository.findByStudentStudentIdAndExamExamId(
                studentId, examId);
    }

    // UPDATE MARK
    public ExamMark updateMark(Long id, ExamMarkRequest request) {

        ExamMark mark = getMarkById(id);

        validateMarks(request);

        Student student = getActiveStudent(request.getStudentId());
        Exam exam = getActiveExam(request.getExamId());
        Subject subject = getActiveSubject(request.getSubjectId());

        validateClassMatch(student, exam, subject);

        boolean duplicate = markRepository
                .existsByStudentStudentIdAndExamExamIdAndSubjectSubjectIdAndMarkIdNot(
                        student.getStudentId(),
                        exam.getExamId(),
                        subject.getSubjectId(),
                        id);

        if (duplicate) {
            throw new DuplicateResourceException(
                    "Mark already exists for this student, exam and subject");
        }

        mark.setStudent(student);
        mark.setExam(exam);
        mark.setSubject(subject);
        mark.setTotalMarks(request.getTotalMarks());
        mark.setObtainedMarks(request.getObtainedMarks());
        mark.setGrade(request.getGrade());
        mark.setRemarks(request.getRemarks());
        mark.setPublishedDate(request.getPublishedDate());

        return markRepository.save(mark);
    }

    // DELETE MARK
    public void deleteMark(Long id) {
        ExamMark mark = getMarkById(id);
        markRepository.delete(mark);
    }

    // VALIDATE MARKS
    private void validateMarks(ExamMarkRequest request) {

        if (request.getTotalMarks() <= 0) {
            throw new BadRequestException(
                    "Total marks must be greater than zero");
        }

        if (request.getObtainedMarks() < 0) {
            throw new BadRequestException(
                    "Obtained marks cannot be negative");
        }

        if (request.getObtainedMarks() > request.getTotalMarks()) {
            throw new BadRequestException(
                    "Obtained marks cannot exceed total marks");
        }
    }

    // GET ACTIVE STUDENT
    private Student getActiveStudent(Long studentId) {

        Student student = studentRepository.findById(studentId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Student not found with ID: " + studentId));

        if (!"ACTIVE".equalsIgnoreCase(student.getStatus())) {
            throw new BadRequestException(
                    "Cannot add marks for an inactive student");
        }

        return student;
    }

    // GET ACTIVE EXAM
    private Exam getActiveExam(Long examId) {

        Exam exam = examRepository.findById(examId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Exam not found with ID: " + examId));

        if ("CANCELLED".equalsIgnoreCase(exam.getStatus())) {
            throw new BadRequestException(
                    "Cannot add marks for a cancelled exam");
        }

        return exam;
    }

    // GET ACTIVE SUBJECT
    private Subject getActiveSubject(Long subjectId) {

        Subject subject = subjectRepository.findById(subjectId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Subject not found with ID: " + subjectId));

        if (!"ACTIVE".equalsIgnoreCase(subject.getStatus())) {
            throw new BadRequestException(
                    "Cannot add marks for an inactive subject");
        }

        return subject;
    }

    // VALIDATE CLASS MATCH
    private void validateClassMatch(
            Student student, Exam exam, Subject subject) {

        if (student.getSchoolClass() == null
                || exam.getSchoolClass() == null
                || subject.getSchoolClass() == null) {

            throw new BadRequestException(
                    "Student, exam and subject must have a class assigned");
        }

        Long studentClassId = student.getSchoolClass().getClassId();
        Long examClassId = exam.getSchoolClass().getClassId();
        Long subjectClassId = subject.getSchoolClass().getClassId();

        if (!studentClassId.equals(examClassId)) {
            throw new BadRequestException(
                    "Student and exam class mismatch");
        }

        if (!subjectClassId.equals(examClassId)) {
            throw new BadRequestException(
                    "Subject and exam class mismatch");
        }
    }
}
