package com.hospital.backend.dto;

import jakarta.validation.constraints.NotNull;

import java.time.LocalDate;
import java.time.LocalTime;

public class AppointmentRequest {

    private Long patientId;

    private String patientEmail;

    @NotNull(message = "Doctor ID is required")
    private Long doctorId;

    private Long hospitalId;

    @NotNull(message = "Appointment date is required")
    private LocalDate appointmentDate;

    private LocalTime appointmentTime;

    private String type;

    private String notes;

    public Long getPatientId() {
        return patientId;
    }

    public void setPatientId(Long patientId) {
        this.patientId = patientId;
    }

    public String getPatientEmail() {
        return patientEmail;
    }

    public void setPatientEmail(String patientEmail) {
        this.patientEmail = patientEmail;
    }

    public Long getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(Long doctorId) {
        this.doctorId = doctorId;
    }

    public Long getHospitalId() {
        return hospitalId;
    }

    public void setHospitalId(Long hospitalId) {
        this.hospitalId = hospitalId;
    }

    public LocalDate getAppointmentDate() {
        return appointmentDate;
    }

    public void setAppointmentDate(LocalDate appointmentDate) {
        this.appointmentDate = appointmentDate;
    }

    public LocalTime getAppointmentTime() {
        return appointmentTime;
    }

    public void setAppointmentTime(LocalTime appointmentTime) {
        this.appointmentTime = appointmentTime;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    // ---- Optional inline new-patient fields ----
    // Used by receptionist when creating a new patient directly during booking

    private String newPatientName;
    private String newPatientEmail;
    private Integer newPatientAge;
    private String newPatientGender;
    private String newPatientPhone;

    public String getNewPatientName() { return newPatientName; }
    public void setNewPatientName(String newPatientName) { this.newPatientName = newPatientName; }

    public String getNewPatientEmail() { return newPatientEmail; }
    public void setNewPatientEmail(String newPatientEmail) { this.newPatientEmail = newPatientEmail; }

    public Integer getNewPatientAge() { return newPatientAge; }
    public void setNewPatientAge(Integer newPatientAge) { this.newPatientAge = newPatientAge; }

    public String getNewPatientGender() { return newPatientGender; }
    public void setNewPatientGender(String newPatientGender) { this.newPatientGender = newPatientGender; }

    public String getNewPatientPhone() { return newPatientPhone; }
    public void setNewPatientPhone(String newPatientPhone) { this.newPatientPhone = newPatientPhone; }
}
