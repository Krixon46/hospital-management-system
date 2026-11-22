package com.hospital.backend.entity;
import java.time.LocalDate;
import jakarta.persistence.*;

@Entity
public class Patient {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // Auto-assigned serial Patient ID with prefix PT e.g. "PT-0001"
    @Column(unique = true, length = 20)
    private String patientSerialId;

    private String medicalIssue;

    private LocalDate treatmentStartDate;

    private Integer age;

    private String gender;

    private Boolean isEmergency = false;

    @OneToOne
    private User user;

    public Patient() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getPatientSerialId() {
        return patientSerialId;
    }

    public void setPatientSerialId(String patientSerialId) {
        this.patientSerialId = patientSerialId;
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
        return isEmergency != null && isEmergency;
    }

    public void setIsEmergency(Boolean isEmergency) {
        this.isEmergency = isEmergency;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}
