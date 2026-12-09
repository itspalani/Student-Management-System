
package com.example.student_management_system.model;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@Entity
@Table(name = "school_classes")
public class SchoolClass {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long classId;

    @NotBlank(message = "Class name is required")
    @Size(max = 50, message = "Class name must not exceed 50 characters")
    @Column(nullable = false, unique = true, length = 50)
    private String className;

    @Size(max = 255, message = "Description must not exceed 255 characters")
    private String description;

    @Column(nullable = false)
    private String status = "ACTIVE";

    public SchoolClass() {
    }

    public SchoolClass(Long classId, String className,
                       String description, String status) {
        this.classId = classId;
        this.className = className;
        this.description = description;
        this.status = status;
    }

    public Long getClassId() {
        return classId;
    }

    public void setClassId(Long classId) {
        this.classId = classId;
    }

    public String getClassName() {
        return className;
    }

    public void setClassName(String className) {
        this.className = className;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
