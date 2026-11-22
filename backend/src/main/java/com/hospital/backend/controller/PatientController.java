package com.hospital.backend.controller;

import com.hospital.backend.dto.AppointmentRequest;
import com.hospital.backend.dto.AppointmentResponse;
import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.dto.ReportResponse;
import com.hospital.backend.entity.User;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.UserRepository;
import com.hospital.backend.service.AppointmentService;
import com.hospital.backend.service.FileUploadService;
import com.hospital.backend.service.PatientService;
import com.hospital.backend.service.ReportService;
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
@RequestMapping("/api/patient")
public class PatientController {

    private final PatientService patientService;
    private final AppointmentService appointmentService;
    private final ReportService reportService;
    private final FileUploadService fileUploadService;
    private final UserRepository userRepository;
    private final com.hospital.backend.service.SlotService slotService;

    public PatientController(PatientService patientService,
                             AppointmentService appointmentService,
                             ReportService reportService,
                             FileUploadService fileUploadService,
                             UserRepository userRepository,
                             com.hospital.backend.service.SlotService slotService) {
        this.patientService = patientService;
        this.appointmentService = appointmentService;
        this.reportService = reportService;
        this.fileUploadService = fileUploadService;
        this.userRepository = userRepository;
        this.slotService = slotService;
    }

    @GetMapping("/me")
    public ResponseEntity<PatientResponse> me() {
        String email = currentUserEmail();
        return ResponseEntity.ok(patientService.getPatientByEmail(email));
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> myAppointments() {
        String email = currentUserEmail();
        return ResponseEntity.ok(
                appointmentService.getPatientAppointments(email));
    }

    @PostMapping("/appointments")
    public ResponseEntity<?> bookAppointment(
            @Valid @RequestBody AppointmentRequest request) {
        throw new com.hospital.backend.exception.BadRequestException(
                "Appointment booking is managed exclusively by Hospital Receptionists. Please contact our reception desk to schedule an appointment.");
    }

    @GetMapping("/reports")
    public ResponseEntity<List<ReportResponse>> myReports() {
        String email = currentUserEmail();
        return ResponseEntity.ok(reportService.getReportsForPatient(email));
    }

    @PostMapping("/profile-pic")
    public ResponseEntity<Map<String, String>> uploadProfilePic(
            @RequestParam("file") MultipartFile file) throws IOException {
        String email = currentUserEmail();
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("User not found"));
        String url = fileUploadService.uploadProfilePic(file);
        user.setProfilePicUrl(url);
        userRepository.save(user);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @PostMapping("/appointments/{id}/check-in")
    public ResponseEntity<AppointmentResponse> checkIn(@PathVariable Long id) {
        String email = currentUserEmail();
        return ResponseEntity.ok(appointmentService.checkInAppointment(id, email));
    }

    @GetMapping("/doctors/{doctorId}/slots")
    public ResponseEntity<com.hospital.backend.dto.AvailableSlotsResponse> getDoctorSlots(
            @PathVariable Long doctorId,
            @RequestParam(name = "date", required = false) String dateStr) {
        java.time.LocalDate date = (dateStr != null && !dateStr.isBlank())
                ? java.time.LocalDate.parse(dateStr)
                : java.time.LocalDate.now();
        return ResponseEntity.ok(slotService.getAvailableSlots(doctorId, date));
    }

    private String currentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext()
                .getAuthentication();
        return authentication != null ? authentication.getName() : "";
    }
}