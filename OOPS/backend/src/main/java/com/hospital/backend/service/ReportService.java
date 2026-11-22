package com.hospital.backend.service;

import com.hospital.backend.dto.ReportRequest;
import com.hospital.backend.dto.ReportResponse;
import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.entity.Report;
import com.hospital.backend.enums.AppointmentStatus;
import com.hospital.backend.exception.BadRequestException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.PatientRepository;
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
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final com.hospital.backend.repository.MedicineRepository medicineRepository;

    public ReportService(ReportRepository reportRepository,
                         AppointmentRepository appointmentRepository,
                         DoctorRepository doctorRepository,
                         PatientRepository patientRepository,
                         UserRepository userRepository,
                         HospitalRepository hospitalRepository,
                         com.hospital.backend.repository.MedicineRepository medicineRepository) {
        this.reportRepository = reportRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.hospitalRepository = hospitalRepository;
        this.medicineRepository = medicineRepository;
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

        // Deduct medicine quantities from inventory
        if (request.getPrescribedItems() != null && !request.getPrescribedItems().isEmpty()) {
            StringBuilder prescribedSummary = new StringBuilder();
            for (ReportRequest.PrescribedItem item : request.getPrescribedItems()) {
                if (item.getMedicineId() != null) {
                    medicineRepository.findById(item.getMedicineId()).ifPresent(med -> {
                        int currentQty = med.getQuantity() != null ? med.getQuantity() : 0;
                        int deductQty = item.getQuantity() != null && item.getQuantity() > 0 ? item.getQuantity() : 1;
                        int newQty = Math.max(0, currentQty - deductQty);
                        med.setQuantity(newQty);
                        if (newQty == 0) {
                            med.setStockStatus("OUT_OF_STOCK");
                        } else if (newQty <= 20) {
                            med.setStockStatus("LOW_STOCK");
                        } else {
                            med.setStockStatus("IN_STOCK");
                        }
                        medicineRepository.save(med);
                    });
                }
                if (prescribedSummary.length() > 0) prescribedSummary.append(", ");
                prescribedSummary.append(item.getMedicineName())
                        .append(" (Qty: ")
                        .append(item.getQuantity() != null ? item.getQuantity() : 1)
                        .append(")");
            }

            if (request.getMedicinePrescribed() == null || request.getMedicinePrescribed().isBlank()) {
                request.setMedicinePrescribed(prescribedSummary.toString());
            }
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

    public ReportResponse getReportById(Long id) {
        Report report = reportRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Report not found with id: " + id));
        return toResponse(report);
    }

    private ReportResponse toResponse(Report report) {
        Appointment appt = report.getAppointment();
        Doctor doc = appt.getDoctor();

        // Get patient age & gender
        Patient patientProfile = patientRepository.findByUser_Id(appt.getPatient().getId()).orElse(null);
        Integer patientAge = (patientProfile != null && patientProfile.getAge() != null) ? patientProfile.getAge() : 32;
        String patientGender = (patientProfile != null && patientProfile.getGender() != null) ? patientProfile.getGender() : "Male";

        // Hospital details
        String hospitalName = "Total Care Central Hospital";
        String hospitalAddress = "12 Park Street, Kolkata";
        String hospitalPhone = "+91 33 2200 1100";
        String scheduledHospital = "Total Care Central Hospital";
        String hospitalStampUrl = null;

        if (appt.getHospital() != null) {
            hospitalName = appt.getHospital().getName();
            hospitalAddress = (appt.getHospital().getAddress() != null ? appt.getHospital().getAddress() : "")
                    + (appt.getHospital().getCity() != null ? ", " + appt.getHospital().getCity() : "");
            hospitalPhone = appt.getHospital().getPhone() != null ? appt.getHospital().getPhone() : "+91 33 2200 1100";
            scheduledHospital = appt.getHospital().getName();
            hospitalStampUrl = appt.getHospital().getOfficialStampUrl();
        } else if (doc.getHospital() != null) {
            hospitalName = doc.getHospital().getName();
            hospitalAddress = (doc.getHospital().getAddress() != null ? doc.getHospital().getAddress() : "")
                    + (doc.getHospital().getCity() != null ? ", " + doc.getHospital().getCity() : "");
            hospitalPhone = doc.getHospital().getPhone() != null ? doc.getHospital().getPhone() : "+91 33 2200 1100";
            scheduledHospital = doc.getHospital().getName();
            hospitalStampUrl = doc.getHospital().getOfficialStampUrl();
        }

        // Fallback: check if any hospital in the database has an official stamp configured
        if (hospitalStampUrl == null) {
            hospitalStampUrl = hospitalRepository.findAll().stream()
                    .filter(h -> h.getOfficialStampUrl() != null && !h.getOfficialStampUrl().isBlank())
                    .findFirst()
                    .map(Hospital::getOfficialStampUrl)
                    .orElse(null);
        }

        return new ReportResponse(
                report.getId(),
                appt.getId(),
                appt.getBookingId(),
                appt.getAppointmentDate(),
                appt.getPatient().getName(),
                patientAge,
                patientGender,
                doc.getUser().getName(),
                doc.getDepartment(),
                doc.getDegree(),
                hospitalName,
                hospitalAddress,
                hospitalPhone,
                scheduledHospital,
                report.getSymptoms(),
                report.getMedicinePrescribed(),
                report.getMedicineDose(),
                report.getDoctorSignatureUrl(),
                hospitalStampUrl,
                report.getCreatedAt()
        );
    }
}
