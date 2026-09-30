package com.hospital.backend.dto;

import java.time.LocalDate;
import java.time.LocalDateTime;

public class ReportResponse {

    private Long id;
    private Long appointmentId;
    private String bookingId;
    private LocalDate appointmentDate;
    private String patientName;
    private String doctorName;
    private String doctorDepartment;
    private String symptoms;
    private String medicinePrescribed;
    private String medicineDose;
    private String doctorSignatureUrl;
    private LocalDateTime createdAt;

    public ReportResponse() {
    }

    public ReportResponse(Long id, Long appointmentId, String bookingId,
                           LocalDate appointmentDate, String patientName,
                           String doctorName, String doctorDepartment,
                           String symptoms, String medicinePrescribed,
                           String medicineDose, String doctorSignatureUrl,
                           LocalDateTime createdAt) {
        this.id = id;
        this.appointmentId = appointmentId;
        this.bookingId = bookingId;
        this.appointmentDate = appointmentDate;
        this.patientName = patientName;
        this.doctorName = doctorName;
        this.doctorDepartment = doctorDepartment;
        this.symptoms = symptoms;
        this.medicinePrescribed = medicinePrescribed;
        this.medicineDose = medicineDose;
        this.doctorSignatureUrl = doctorSignatureUrl;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getAppointmentId() { return appointmentId; }
    public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

    public String getBookingId() { return bookingId; }
    public void setBookingId(String bookingId) { this.bookingId = bookingId; }

    public LocalDate getAppointmentDate() { return appointmentDate; }
    public void setAppointmentDate(LocalDate appointmentDate) { this.appointmentDate = appointmentDate; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getDoctorName() { return doctorName; }
    public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

    public String getDoctorDepartment() { return doctorDepartment; }
    public void setDoctorDepartment(String doctorDepartment) { this.doctorDepartment = doctorDepartment; }

    public String getSymptoms() { return symptoms; }
    public void setSymptoms(String symptoms) { this.symptoms = symptoms; }

    public String getMedicinePrescribed() { return medicinePrescribed; }
    public void setMedicinePrescribed(String medicinePrescribed) { this.medicinePrescribed = medicinePrescribed; }

    public String getMedicineDose() { return medicineDose; }
    public void setMedicineDose(String medicineDose) { this.medicineDose = medicineDose; }

    public String getDoctorSignatureUrl() { return doctorSignatureUrl; }
    public void setDoctorSignatureUrl(String doctorSignatureUrl) { this.doctorSignatureUrl = doctorSignatureUrl; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
