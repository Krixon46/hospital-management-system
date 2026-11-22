package com.hospital.backend.service;

import com.hospital.backend.dto.AppointmentResponse;
import com.hospital.backend.dto.FollowUpRequestDTO;
import com.hospital.backend.entity.*;
import com.hospital.backend.enums.AppointmentStatus;
import com.hospital.backend.enums.AppointmentType;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;
import java.util.stream.Collectors;

@Service
public class FollowUpService {

    private final FollowUpRequestRepository followUpRequestRepository;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final AppointmentRepository appointmentRepository;
    private final HospitalRepository hospitalRepository;
    private final PatientRepository patientRepository;
    private final Random random = new Random();

    public FollowUpService(FollowUpRequestRepository followUpRequestRepository,
                           DoctorRepository doctorRepository,
                           UserRepository userRepository,
                           AppointmentRepository appointmentRepository,
                           HospitalRepository hospitalRepository,
                           PatientRepository patientRepository) {
        this.followUpRequestRepository = followUpRequestRepository;
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.appointmentRepository = appointmentRepository;
        this.hospitalRepository = hospitalRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public FollowUpRequestDTO createFollowUpRequest(String doctorEmail, Long patientUserId,
                                                     LocalDate preferredDate, String reason) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        User patient = userRepository.findById(patientUserId)
                .orElseThrow(() -> new NotFoundException("Patient user not found"));

        FollowUpRequest req = new FollowUpRequest();
        req.setDoctor(doctor);
        req.setPatient(patient);
        req.setPreferredDate(preferredDate);
        req.setReason(reason);
        req.setStatus("PENDING");
        req = followUpRequestRepository.save(req);
        return toDTO(req);
    }

    public List<FollowUpRequestDTO> getRequestsForDoctor(String doctorEmail) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        return followUpRequestRepository.findByDoctor_IdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<FollowUpRequestDTO> getPendingRequests() {
        return followUpRequestRepository.findByStatusOrderByCreatedAtDesc("PENDING")
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<FollowUpRequestDTO> getAllRequests() {
        return followUpRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public FollowUpRequestDTO approveFollowUp(Long requestId, String approvedTimeStr, String receptionistNotes) {
        FollowUpRequest req = followUpRequestRepository.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Follow-up request not found"));

        // Parse time
        LocalTime approvedTime = LocalTime.of(10, 0); // default
        if (approvedTimeStr != null && !approvedTimeStr.isBlank()) {
            try {
                approvedTime = LocalTime.parse(approvedTimeStr, DateTimeFormatter.ofPattern("HH:mm"));
            } catch (Exception e) {
                try { approvedTime = LocalTime.parse(approvedTimeStr); } catch (Exception ex) { /* use default */ }
            }
        }

        // Create the appointment
        Doctor doctor = req.getDoctor();
        User patient = req.getPatient();
        Hospital hospital = doctor.getHospital();
        if (hospital == null) {
            hospital = hospitalRepository.findAll().stream().findFirst().orElse(null);
        }

        String datePart = req.getPreferredDate() != null
                ? req.getPreferredDate().format(DateTimeFormatter.ofPattern("yyyyMMdd"))
                : LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomPart = String.format("%04d", random.nextInt(10000));
        String bookingId = "FU-" + datePart + "-" + randomPart;

        Appointment appt = new Appointment();
        appt.setBookingId(bookingId);
        appt.setPatient(patient);
        appt.setDoctor(doctor);
        appt.setHospital(hospital);
        appt.setAppointmentDate(req.getPreferredDate() != null ? req.getPreferredDate() : LocalDate.now());
        appt.setAppointmentTime(approvedTime);
        appt.setType(AppointmentType.FOLLOW_UP);
        appt.setStatus(AppointmentStatus.CONFIRMED);
        appt.setNotes("Follow-up visit requested by Dr. " + doctor.getUser().getName()
                + (req.getReason() != null ? ". Reason: " + req.getReason() : "")
                + (receptionistNotes != null && !receptionistNotes.isBlank() ? " | Receptionist note: " + receptionistNotes : ""));
        appt = appointmentRepository.save(appt);

        // Update request
        req.setStatus("APPROVED");
        req.setReceptionistNotes(receptionistNotes);
        req.setBookedAppointmentId(appt.getId());
        req.setReviewedAt(LocalDateTime.now());
        req = followUpRequestRepository.save(req);
        return toDTO(req);
    }

    @Transactional
    public FollowUpRequestDTO rejectFollowUp(Long requestId, String receptionistNotes) {
        FollowUpRequest req = followUpRequestRepository.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Follow-up request not found"));
        req.setStatus("REJECTED");
        req.setReceptionistNotes(receptionistNotes);
        req.setReviewedAt(LocalDateTime.now());
        req = followUpRequestRepository.save(req);
        return toDTO(req);
    }

    private FollowUpRequestDTO toDTO(FollowUpRequest req) {
        FollowUpRequestDTO dto = new FollowUpRequestDTO();
        dto.setId(req.getId());
        dto.setDoctorId(req.getDoctor().getId());
        dto.setDoctorName(req.getDoctor().getUser().getName());
        dto.setDoctorDepartment(req.getDoctor().getDepartment());
        dto.setPatientId(req.getPatient().getId());
        dto.setPatientName(req.getPatient().getName());
        dto.setPatientEmail(req.getPatient().getEmail());
        dto.setPreferredDate(req.getPreferredDate());
        dto.setReason(req.getReason());
        dto.setStatus(req.getStatus());
        dto.setBookedAppointmentId(req.getBookedAppointmentId());
        dto.setReceptionistNotes(req.getReceptionistNotes());
        dto.setCreatedAt(req.getCreatedAt());
        dto.setReviewedAt(req.getReviewedAt());
        return dto;
    }
}

