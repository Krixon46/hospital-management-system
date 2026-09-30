package com.hospital.backend.service;

import com.hospital.backend.dto.ReportRequest;
import com.hospital.backend.dto.ReportResponse;
import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Report;
import com.hospital.backend.enums.AppointmentStatus;
import com.hospital.backend.exception.BadRequestException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.ReportRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReportService {

    private final ReportRepository reportRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;

    public ReportService(ReportRepository reportRepository,
                         AppointmentRepository appointmentRepository,
                         DoctorRepository doctorRepository,
                         UserRepository userRepository) {
        this.reportRepository = reportRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public ReportResponse createReport(ReportRequest request, String doctorEmail) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        Appointment appointment = appointmentRepository.findById(request.getAppointmentId())
                .orElseThrow(() -> new NotFoundException("Appointment not found"));

        // Verify the doctor owns this appointment
        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException("You can only create reports for your own appointments");
        }

        // Check if report already exists
        if (reportRepository.findByAppointment_Id(appointment.getId()).isPresent()) {
            throw new BadRequestException("A report already exists for this appointment");
        }

        Report report = new Report();
        report.setAppointment(appointment);
        report.setSymptoms(request.getSymptoms());
        report.setMedicinePrescribed(request.getMedicinePrescribed());
        report.setMedicineDose(request.getMedicineDose());
        report.setDoctorSignatureUrl(doctor.getSignatureUrl());

        // Mark appointment as completed when report is generated
        appointment.setStatus(AppointmentStatus.COMPLETED);
        appointmentRepository.save(appointment);

        report = reportRepository.save(report);
        return toResponse(report);
    }

    public List<ReportResponse> getReportsForPatient(String patientEmail) {
        var patient = userRepository.findByEmail(patientEmail)
                .orElseThrow(() -> new NotFoundException("Patient not found"));
        return reportRepository.findByAppointment_Patient_IdOrderByCreatedAtDesc(patient.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<ReportResponse> getReportsForDoctor(String doctorEmail) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        return reportRepository.findByAppointment_Doctor_IdOrderByCreatedAtDesc(doctor.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ReportResponse getReportForAppointment(Long appointmentId) {
        Report report = reportRepository.findByAppointment_Id(appointmentId)
                .orElse(null);
        return report != null ? toResponse(report) : null;
    }

    private ReportResponse toResponse(Report report) {
        Appointment appt = report.getAppointment();
        return new ReportResponse(
                report.getId(),
                appt.getId(),
                appt.getBookingId(),
                appt.getAppointmentDate(),
                appt.getPatient().getName(),
                appt.getDoctor().getUser().getName(),
                appt.getDoctor().getDepartment(),
                report.getSymptoms(),
                report.getMedicinePrescribed(),
                report.getMedicineDose(),
                report.getDoctorSignatureUrl(),
                report.getCreatedAt()
        );
    }
}
