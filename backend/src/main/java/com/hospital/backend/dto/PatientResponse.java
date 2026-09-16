package com.hospital.backend.dto;

import java.time.LocalDate;

public class PatientResponse {

    private Long id;
    private String name;
    private String email;
    private String medicalIssue;
    private LocalDate treatmentStartDate;

    public PatientResponse() {
    }

    public PatientResponse(Long id, String name, String email,
                           String medicalIssue, LocalDate treatmentStartDate) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.medicalIssue = medicalIssue;
        this.treatmentStartDate = treatmentStartDate;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getMedicalIssue() {
        return medicalIssue;
    }

    public void setMedicalIssue(String medicalIssue) {
        this.medicalIssue = medicalIssue;
    }

    public LocalDate getTreatmentStartDate() {
        return treatmentStartDate;
    }

    public void setTreatmentStartDate(LocalDate treatmentStartDate) {
        this.treatmentStartDate = treatmentStartDate;
    }
}