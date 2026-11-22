package com.hospital.backend.controller;

import com.hospital.backend.dto.*;
import com.hospital.backend.repository.AmbulanceRepository;
import com.hospital.backend.service.AppointmentService;
import com.hospital.backend.service.DoctorService;
import com.hospital.backend.service.HospitalService;
import com.hospital.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/receptionist")
public class ReceptionistController {

    private final AppointmentService appointmentService;
    private final PatientService patientService;
    private final DoctorService doctorService;
    private final HospitalService hospitalService;
    private final com.hospital.backend.service.ReportService reportService;
    private final AmbulanceRepository ambulanceRepository;
    private final com.hospital.backend.service.FollowUpService followUpService;
    private final com.hospital.backend.service.BillingService billingService;
    private final com.hospital.backend.service.SlotService slotService;

    public ReceptionistController(AppointmentService appointmentService,
                                  PatientService patientService,
                                  DoctorService doctorService,
                                  HospitalService hospitalService,
                                  com.hospital.backend.service.ReportService reportService,
                                  AmbulanceRepository ambulanceRepository,
                                  com.hospital.backend.service.FollowUpService followUpService,
                                  com.hospital.backend.service.BillingService billingService,
                                  com.hospital.backend.service.SlotService slotService) {
        this.appointmentService = appointmentService;
        this.patientService = patientService;
        this.doctorService = doctorService;
        this.hospitalService = hospitalService;
        this.reportService = reportService;
        this.ambulanceRepository = ambulanceRepository;
        this.followUpService = followUpService;
        this.billingService = billingService;
        this.slotService = slotService;
    }

    @GetMapping("/appointments")
    public ResponseEntity<List<AppointmentResponse>> listAppointments() {
        return ResponseEntity.ok(appointmentService.getAllAppointments());
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentResponse> bookAppointment(
            @Valid @RequestBody AppointmentRequest request) {
        AppointmentResponse booked = appointmentService.bookAppointmentByReceptionist(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(booked);
    }

    @PutMapping("/appointments/{id}")
    public ResponseEntity<AppointmentResponse> updateAppointment(
            @PathVariable Long id,
            @RequestBody AppointmentUpdateRequest request) {
        return ResponseEntity.ok(appointmentService.updateAppointmentByReceptionist(id, request));
    }

    @PutMapping("/appointments/{id}/status")
    public ResponseEntity<AppointmentResponse> updateStatus(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String status = body.getOrDefault("status", "CONFIRMED");
        return ResponseEntity.ok(appointmentService.updateStatusByReceptionist(id, status));
    }

    @GetMapping("/ambulances")
    public ResponseEntity<List<AmbulanceResponse>> listAmbulances() {
        return ResponseEntity.ok(
                ambulanceRepository.findAll().stream()
                        .map(a -> new AmbulanceResponse(
                                a.getId(),
                                a.getVehicleNumber(),
                                a.getStatus(),
                                a.getHospital() != null ? a.getHospital().getId() : null,
                                a.getHospital() != null ? a.getHospital().getName() : null,
                                a.getLastUpdated()
                        ))
                        .toList()
        );
    }

    @GetMapping("/patients")
    public ResponseEntity<List<PatientResponse>> listPatients() {
        return ResponseEntity.ok(patientService.getAllPatients());
    }

    @PostMapping("/patients")
    public ResponseEntity<PatientResponse> addPatient(@Valid @RequestBody PatientRequest request) {
        PatientResponse created = patientService.addPatient(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/patients/{id}")
    public ResponseEntity<PatientResponse> updatePatient(
            @PathVariable Long id,
            @RequestBody PatientRequest request) {
        return ResponseEntity.ok(patientService.updatePatient(id, request));
    }

    @GetMapping("/patients/{id}/timeline")
    public ResponseEntity<PatientTimelineResponse> getPatientTimeline(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.getPatientTimeline(id));
    }

    @GetMapping("/reports/{id}")
    public ResponseEntity<ReportResponse> getReportById(@PathVariable Long id) {
        return ResponseEntity.ok(reportService.getReportById(id));
    }

    @GetMapping("/appointments/{appointmentId}/report")
    public ResponseEntity<ReportResponse> getReportForAppointment(@PathVariable Long appointmentId) {
        ReportResponse report = reportService.getReportForAppointment(appointmentId);
        if (report == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(report);
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorResponse>> listDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @GetMapping("/hospitals")
    public ResponseEntity<List<HospitalResponse>> listHospitals() {
        return ResponseEntity.ok(hospitalService.getAllHospitals());
    }

    // Follow-up requests
    @GetMapping("/follow-up-requests")
    public ResponseEntity<List<FollowUpRequestDTO>> listFollowUpRequests() {
        return ResponseEntity.ok(followUpService.getAllRequests());
    }

    @PutMapping("/follow-up-requests/{id}/approve")
    public ResponseEntity<FollowUpRequestDTO> approveFollowUpRequest(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String approvedTime = body.get("approvedTime");
        String notes = body.get("receptionistNotes");
        return ResponseEntity.ok(followUpService.approveFollowUp(id, approvedTime, notes));
    }

    @PutMapping("/follow-up-requests/{id}/reject")
    public ResponseEntity<FollowUpRequestDTO> rejectFollowUpRequest(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("receptionistNotes") : null;
        return ResponseEntity.ok(followUpService.rejectFollowUp(id, notes));
    }

    // Move to end of queue for this block
    @PutMapping("/appointments/{id}/move-to-end")
    public ResponseEntity<AppointmentResponse> moveToEndOfQueue(@PathVariable Long id) {
        return ResponseEntity.ok(appointmentService.moveToEndOfQueue(id));
    }

    // 15-minute slot lookup
    @GetMapping("/doctors/{doctorId}/slots")
    public ResponseEntity<AvailableSlotsResponse> getDoctorSlots(
            @PathVariable Long doctorId,
            @RequestParam(name = "date", required = false) String dateStr) {
        java.time.LocalDate date = (dateStr != null && !dateStr.isBlank())
                ? java.time.LocalDate.parse(dateStr)
                : java.time.LocalDate.now();
        return ResponseEntity.ok(slotService.getAvailableSlots(doctorId, date));
    }

    // Billing & Payment (Fee Rs 500)
    @PostMapping("/appointments/{id}/bill")
    public ResponseEntity<BillResponse> createOrPayBill(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String paymentMethod = body != null ? body.get("paymentMethod") : "CASH";
        return ResponseEntity.ok(billingService.createOrUpdateBill(id, paymentMethod));
    }

    @GetMapping("/appointments/{id}/bill")
    public ResponseEntity<BillResponse> getAppointmentBill(@PathVariable Long id) {
        return ResponseEntity.ok(billingService.getBillForAppointment(id));
    }

    @GetMapping(value = "/bills/{billId}/receipt", produces = "text/html")
    public ResponseEntity<String> getReceiptHtml(@PathVariable Long billId) {
        return ResponseEntity.ok(billingService.generateReceiptHtml(billId));
    }
}
