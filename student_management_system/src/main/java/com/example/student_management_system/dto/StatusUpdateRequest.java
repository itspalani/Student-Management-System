package com.example.student_management_system.dto;

import jakarta.validation.constraints.NotNull;

public class StatusUpdateRequest {

    @NotNull
    private Boolean active;

    public StatusUpdateRequest() {}

    public Boolean getActive() {
        return active;
    }

    public void setActive(Boolean active) {
        this.active = active;
    }
}