package com.hospital.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class FollowUpRequestDTO {
    private Long id;
    private Long doctorId;
    private String doctorName;
    private String doctorDepartment;
    private Long patientId;
    private String patientName;
    private String patientEmail;
    private LocalDate preferredDate;
    private String reason;
    private String status;
    private Long bookedAppointmentId;
    private String receptionistNotes;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;

    // For approving: receptionist sets the time slot
    private String approvedTime;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getDoctorDepartment() { return doctorDepartment; }
    public void setDoctorDepartment(String doctorDepartment) { this.doctorDepartment = doctorDepartment; }
    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }
    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }
    public String getPatientEmail() { return patientEmail; }
    public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }
    public LocalDate getPreferredDate() { return preferredDate; }
    public void setPreferredDate(LocalDate preferredDate) { this.preferredDate = preferredDate; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Long getBookedAppointmentId() { return bookedAppointmentId; }
    public void setBookedAppointmentId(Long bookedAppointmentId) { this.bookedAppointmentId = bookedAppointmentId; }
    public String getReceptionistNotes() { return receptionistNotes; }
    public void setReceptionistNotes(String receptionistNotes) { this.receptionistNotes = receptionistNotes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
    public String getApprovedTime() { return approvedTime; }
    public void setApprovedTime(String approvedTime) { this.approvedTime = approvedTime; }
}

