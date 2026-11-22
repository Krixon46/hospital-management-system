package com.hospital.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
public class DoctorScheduleRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false)
    private Doctor doctor;

    private String requestedWorkingDays; // e.g. "MON,TUE,WED,THU,FRI,SAT"

    private String requestedShiftBlock; // "MORNING" or "EVENING"

    @Column(length = 500)
    private String reason;

    @Column(nullable = false)
    private String status = "PENDING"; // PENDING, APPROVED, REJECTED

    @Column(length = 500)
    private String adminNotes;

    private LocalDateTime createdAt;
    private LocalDateTime reviewedAt;

    @PrePersist
    protected void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Doctor getDoctor() { return doctor; }
    public void setDoctor(Doctor doctor) { this.doctor = doctor; }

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

