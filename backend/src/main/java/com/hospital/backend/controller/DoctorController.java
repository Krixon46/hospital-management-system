package com.hospital.backend.controller;

import com.hospital.backend.dto.AppointmentResponse;
import com.hospital.backend.dto.DoctorResponse;
import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.dto.ReportRequest;
import com.hospital.backend.dto.ReportResponse;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.User;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.UserRepository;
import com.hospital.backend.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private final PatientService patientService;
    private final DoctorService doctorService;
    private final AppointmentService appointmentService;
    private final ReportService reportService;
    private final FileUploadService fileUploadService;
    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final DoctorScheduleService doctorScheduleService;
    private final FollowUpService followUpService;
    private final SlotService slotService;

    public DoctorController(PatientService patientService,
                            DoctorService doctorService,
                            AppointmentService appointmentService,
                            ReportService reportService,
                            FileUploadService fileUploadService,
                            DoctorRepository doctorRepository,
                            UserRepository userRepository,
                            DoctorScheduleService doctorScheduleService,
                            FollowUpService followUpService,
                            SlotService slotService) {
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.appointmentService = appointmentService;
        this.reportService = reportService;
        this.fileUploadService = fileUploadService;
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.doctorScheduleService = doctorScheduleService;
        this.followUpService = followUpService;
        this.slotService = slotService;
    }

    @GetMapping("/me")
    public ResponseEntity<DoctorResponse> me() {
        String email = currentUserEmail();
        return ResponseEntity.ok(doctorService.getDoctorByEmail(email));
    }

    @GetMapping("/patients")
    public ResponseEntity<List<PatientResponse>> allPatients() {
        String email = currentUserEmail();
        return ResponseEntity.ok(patientService.getPatientsForDoctor(email));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> myAppointments() {
        String email = currentUserEmail();
        return ResponseEntity.ok(
                appointmentService.getDoctorAppointments(email));
    }

    @GetMapping("/patients/{patientId}/appointments")
    public ResponseEntity<List<AppointmentResponse>> patientAppointments(
            @PathVariable Long patientId) {
        String email = currentUserEmail();
        return ResponseEntity.ok(
                appointmentService.getAppointmentsForDoctorAndPatient(email, patientId));
    }

    @GetMapping("/patients/{patientId}/timeline")
    public ResponseEntity<com.hospital.backend.dto.PatientTimelineResponse> patientTimeline(
            @PathVariable Long patientId) {
        return ResponseEntity.ok(appointmentService.getPatientTimeline(patientId));
    }

    @PostMapping("/reports")
    public ResponseEntity<ReportResponse> createReport(
            @Valid @RequestBody ReportRequest request) {
        String email = currentUserEmail();
        ReportResponse report = reportService.createReport(request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(report);
    }

    @GetMapping("/appointments/{appointmentId}/report")
    public ResponseEntity<ReportResponse> getReportForAppointment(
            @PathVariable Long appointmentId) {
        ReportResponse report = reportService.getReportForAppointment(appointmentId);
        if (report == null) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.ok(report);
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String email = currentUserEmail();
        String status = body.getOrDefault("status", "COMPLETED");
        return ResponseEntity.ok(
                appointmentService.updateStatus(id, status, email));
    }

    @PutMapping("/hospital")
    public ResponseEntity<DoctorResponse> updateHospital(
            @RequestBody Map<String, Long> body) {
        String email = currentUserEmail();
        Long hospitalId = body.get("hospitalId");
        return ResponseEntity.ok(doctorService.updateDoctorHospital(email, hospitalId));
    }

    @PostMapping("/profile-pic")
    public ResponseEntity<Map<String, String>> uploadProfilePic(
            @RequestParam("file") MultipartFile file) throws IOException {
        String email = currentUserEmail();
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        String url = fileUploadService.uploadProfilePic(file);
        User user = doctor.getUser();
        user.setProfilePicUrl(url);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/signature")
    public ResponseEntity<Map<String, String>> uploadSignature(
            @RequestParam("file") MultipartFile file) throws IOException {
        String email = currentUserEmail();
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        String url = fileUploadService.uploadSignature(file);
        doctor.setSignatureUrl(url);
        doctorRepository.save(doctor);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/schedule-request")
    public ResponseEntity<com.hospital.backend.dto.DoctorScheduleRequestDTO> submitScheduleRequest(
            @RequestBody Map<String, String> body) {
        String email = currentUserEmail();
        String requestedWorkingDays = body.get("requestedWorkingDays");
        String requestedShiftBlock = body.get("requestedShiftBlock");
        String reason = body.get("reason");
        return ResponseEntity.status(HttpStatus.CREATED).body(
                doctorScheduleService.submitRequest(email, requestedWorkingDays, requestedShiftBlock, reason));
    }

    @GetMapping("/schedule-requests")
    public ResponseEntity<List<com.hospital.backend.dto.DoctorScheduleRequestDTO>> getMyScheduleRequests() {
        String email = currentUserEmail();
        return ResponseEntity.ok(doctorScheduleService.getRequestsForDoctor(email));
    }

    @PostMapping("/follow-up-requests")
    public ResponseEntity<com.hospital.backend.dto.FollowUpRequestDTO> createFollowUpRequest(
            @RequestBody Map<String, Object> body) {
        String email = currentUserEmail();
        Long patientUserId = body.get("patientUserId") != null ? Long.valueOf(body.get("patientUserId").toString()) : null;
        if (patientUserId == null && body.get("patientId") != null) {
            patientUserId = Long.valueOf(body.get("patientId").toString());
        }
        java.time.LocalDate preferredDate = body.get("preferredDate") != null
                ? java.time.LocalDate.parse(body.get("preferredDate").toString())
                : java.time.LocalDate.now().plusDays(7);
        String reason = (String) body.get("reason");
        return ResponseEntity.status(HttpStatus.CREATED).body(
                followUpService.createFollowUpRequest(email, patientUserId, preferredDate, reason));
    }

    @GetMapping("/follow-up-requests")
    public ResponseEntity<List<com.hospital.backend.dto.FollowUpRequestDTO>> getMyFollowUpRequests() {
        String email = currentUserEmail();
        return ResponseEntity.ok(followUpService.getRequestsForDoctor(email));
    }

    @GetMapping("/queue")
    public ResponseEntity<List<AppointmentResponse>> getTodayQueue(
            @RequestParam(name = "date", required = false) String dateStr) {
        String email = currentUserEmail();
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        java.time.LocalDate date = (dateStr != null && !dateStr.isBlank())
                ? java.time.LocalDate.parse(dateStr)
                : java.time.LocalDate.now();
        return ResponseEntity.ok(appointmentService.getCheckedInQueue(doctor.getId(), date));
    }

    @GetMapping("/slots")
    public ResponseEntity<com.hospital.backend.dto.AvailableSlotsResponse> getMySlots(
            @RequestParam(name = "date", required = false) String dateStr) {
        String email = currentUserEmail();
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        java.time.LocalDate date = (dateStr != null && !dateStr.isBlank())
                ? java.time.LocalDate.parse(dateStr)
                : java.time.LocalDate.now();
        return ResponseEntity.ok(slotService.getAvailableSlots(doctor.getId(), date));
    }

    private String currentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext()
                .getAuthentication();
        return authentication != null ? authentication.getName() : "";
    }
}