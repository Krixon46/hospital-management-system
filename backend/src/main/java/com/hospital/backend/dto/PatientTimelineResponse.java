package com.hospital.backend.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

public class PatientTimelineResponse {

    private Long patientId;
    private String patientName;
    private String patientEmail;
    private Integer patientAge;
    private String patientGender;
    private LocalDate registrationDate;
    private String patientSerialId;
    private List<TimelineEntry> appointments;

    public PatientTimelineResponse() {}

    public PatientTimelineResponse(Long patientId, String patientName, String patientEmail,
                                    Integer patientAge, String patientGender,
                                    LocalDate registrationDate, List<TimelineEntry> appointments) {
        this.patientId = patientId;
        this.patientName = patientName;
        this.patientEmail = patientEmail;
        this.patientAge = patientAge;
        this.patientGender = patientGender;
        this.registrationDate = registrationDate;
        this.appointments = appointments;
    }

    // ---- Getters / Setters ----

    public Long getPatientId() { return patientId; }
    public void setPatientId(Long patientId) { this.patientId = patientId; }

    public String getPatientName() { return patientName; }
    public void setPatientName(String patientName) { this.patientName = patientName; }

    public String getPatientEmail() { return patientEmail; }
    public void setPatientEmail(String patientEmail) { this.patientEmail = patientEmail; }

    public Integer getPatientAge() { return patientAge; }
    public void setPatientAge(Integer patientAge) { this.patientAge = patientAge; }
    public Integer getAge() { return patientAge; }

    public String getPatientGender() { return patientGender; }
    public void setPatientGender(String patientGender) { this.patientGender = patientGender; }
    public String getGender() { return patientGender; }

    public LocalDate getRegistrationDate() { return registrationDate; }
    public void setRegistrationDate(LocalDate registrationDate) { this.registrationDate = registrationDate; }

    public String getPatientSerialId() { return patientSerialId; }
    public void setPatientSerialId(String patientSerialId) { this.patientSerialId = patientSerialId; }

    public List<TimelineEntry> getAppointments() { return appointments; }
    public void setAppointments(List<TimelineEntry> appointments) { this.appointments = appointments; }
    public List<TimelineEntry> getEntries() { return appointments; }

    // ---- Inner class for each appointment event ----

    public static class TimelineEntry {
        private Long appointmentId;
        private String bookingId;
        private LocalDate date;

        @JsonFormat(pattern = "HH:mm")
        private LocalTime time;

        private String doctorName;
        private String department;
        private String hospitalName;
        private String status;
        private String type;
        private boolean hasReport;
        private Long reportId;
        private String notes;

        public TimelineEntry() {}

        public TimelineEntry(Long appointmentId, String bookingId, LocalDate date, LocalTime time,
                              String doctorName, String department, String hospitalName,
                              String status, String type, boolean hasReport, Long reportId, String notes) {
            this.appointmentId = appointmentId;
            this.bookingId = bookingId;
            this.date = date;
            this.time = time;
            this.doctorName = doctorName;
            this.department = department;
            this.hospitalName = hospitalName;
            this.status = status;
            this.type = type;
            this.hasReport = hasReport;
            this.reportId = reportId;
            this.notes = notes;
        }

        public Long getAppointmentId() { return appointmentId; }
        public void setAppointmentId(Long appointmentId) { this.appointmentId = appointmentId; }

        public String getBookingId() { return bookingId; }
        public void setBookingId(String bookingId) { this.bookingId = bookingId; }

        public LocalDate getDate() { return date; }
        public void setDate(LocalDate date) { this.date = date; }
        public LocalDate getAppointmentDate() { return date; }

        public LocalTime getTime() { return time; }
        public void setTime(LocalTime time) { this.time = time; }
        public LocalTime getAppointmentTime() { return time; }

        public String getDoctorName() { return doctorName; }
        public void setDoctorName(String doctorName) { this.doctorName = doctorName; }

        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }

        public String getHospitalName() { return hospitalName; }
        public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

        public String getStatus() { return status; }
        public void setStatus(String status) { this.status = status; }

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }

        public boolean isHasReport() { return hasReport; }
        public void setHasReport(boolean hasReport) { this.hasReport = hasReport; }

        public Long getReportId() { return reportId; }
        public void setReportId(Long reportId) { this.reportId = reportId; }

        public String getNotes() { return notes; }
        public void setNotes(String notes) { this.notes = notes; }
    }
}
