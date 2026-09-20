package com.hospital.backend.controller;

import com.hospital.backend.dto.AppointmentRequest;
import com.hospital.backend.dto.AppointmentResponse;
import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.service.AppointmentService;
import com.hospital.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/patient")
public class PatientController {

    private final PatientService patientService;
    private final AppointmentService appointmentService;

    public PatientController(PatientService patientService,
                             AppointmentService appointmentService) {
        this.patientService = patientService;
        this.appointmentService = appointmentService;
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
    public ResponseEntity<AppointmentResponse> bookAppointment(
            @Valid @RequestBody AppointmentRequest request) {
        String email = currentUserEmail();
        AppointmentResponse booked =
                appointmentService.bookAppointment(request, email);
        return ResponseEntity.status(HttpStatus.CREATED).body(booked);
    }

    private String currentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext()
                .getAuthentication();
        return authentication != null ? authentication.getName() : "";
    }
}