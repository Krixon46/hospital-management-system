package com.hospital.backend.dto;

import java.time.LocalDate;

public class PatientResponse {

    private Long id;
    private String patientSerialId;
    private String name;
    private String email;
    private String medicalIssue;
    private LocalDate treatmentStartDate;
    private String profilePicUrl;
    private Integer age;
    private String gender;
    private Boolean isEmergency;

    public PatientResponse() {
    }

    public PatientResponse(Long id, String name, String email,
                           String medicalIssue, LocalDate treatmentStartDate,
                           String profilePicUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.medicalIssue = medicalIssue;
        this.treatmentStartDate = treatmentStartDate;
        this.profilePicUrl = profilePicUrl;
    }

    public PatientResponse(Long id, String name, String email,
                           String medicalIssue, LocalDate treatmentStartDate,
                           String profilePicUrl, Integer age, String gender) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.medicalIssue = medicalIssue;
        this.treatmentStartDate = treatmentStartDate;
        this.profilePicUrl = profilePicUrl;
        this.age = age;
        this.gender = gender;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPatientSerialId() { return patientSerialId; }
    public void setPatientSerialId(String patientSerialId) { this.patientSerialId = patientSerialId; }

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

    public String getProfilePicUrl() {
        return profilePicUrl;
    }

    public void setProfilePicUrl(String profilePicUrl) {
        this.profilePicUrl = profilePicUrl;
    }

    public Integer getAge() {
        return age;
    }

    public void setAge(Integer age) {
        this.age = age;
    }

    public String getGender() {
        return gender;
    }

    public void setGender(String gender) {
        this.gender = gender;
    }

    public Boolean getIsEmergency() {
        return isEmergency;
    }

    public void setIsEmergency(Boolean isEmergency) {
        this.isEmergency = isEmergency;
    }
}
