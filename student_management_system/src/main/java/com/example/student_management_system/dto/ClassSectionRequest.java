
package com.example.student_management_system.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ClassSectionRequest {

    @NotBlank(message = "Section name is required")
    @Size(max = 30, message = "Section name must not exceed 30 characters")
    private String sectionName;

    @NotNull(message = "Class ID is required")
    private Long classId;

    // Optional: class teacher
    private Long teacherId;

    public ClassSectionRequest() {
    }

    public String getSectionName() {
        return sectionName;
    }

    public void setSectionName(String sectionName) {
        this.sectionName = sectionName;
    }

    public Long getClassId() {
        return classId;
    }

    public void setClassId(Long classId) {
        this.classId = classId;
    }

    public Long getTeacherId() {
        return teacherId;
    }

    public void setTeacherId(Long teacherId) {
        this.teacherId = teacherId;
    }
}
