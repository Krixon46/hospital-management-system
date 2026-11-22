package com.hospital.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class DoctorScheduleRequestDTO {
    private Long id;
    private Long doctorId;
    private String doctorName;
    private String currentWorkingDays;
    private String currentShiftBlock;
    private String requestedWorkingDays;
    private String requestedShiftBlock;
    private String reason;
    private String status;
    private String adminNotes;
    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getDoctorId() { return doctorId; }
    public void setDoctorId(Long doctorId) { this.doctorId = doctorId; }
    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }
    public String getCurrentWorkingDays() { return currentWorkingDays; }
    public void setCurrentWorkingDays(String currentWorkingDays) { this.currentWorkingDays = currentWorkingDays; }
    public String getCurrentShiftBlock() { return currentShiftBlock; }
    public void setCurrentShiftBlock(String currentShiftBlock) { this.currentShiftBlock = currentShiftBlock; }
    public String getRequestedWorkingDays() { return requestedWorkingDays; }
    public void setRequestedWorkingDays(String requestedWorkingDays) { this.requestedWorkingDays = requestedWorkingDays; }
    public String getRequestedShiftBlock() { return requestedShiftBlock; }
    public void setRequestedShiftBlock(String requestedShiftBlock) { this.requestedShiftBlock = requestedShiftBlock; }
    public String getReason() { return reason; }
    public void setReason(String reason) { this.reason = reason; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public String getAdminNotes() { return adminNotes; }
    public void setAdminNotes(String adminNotes) { this.adminNotes = adminNotes; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getReviewedAt() { return reviewedAt; }
    public void setReviewedAt(LocalDateTime reviewedAt) { this.reviewedAt = reviewedAt; }
}

