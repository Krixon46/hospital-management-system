package com.hospital.backend.controller;

import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.service.PatientService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patient")
public class PatientController {

    private final PatientService patientService;

    public PatientController(PatientService patientService) {
        this.patientService = patientService;
    }

    @GetMapping("/me")
    public ResponseEntity<PatientResponse> me() {
        Authentication authentication = SecurityContextHolder.getContext()
                .getAuthentication();
        String email = authentication != null ? authentication.getName() : "";
        return ResponseEntity.ok(patientService.getPatientByEmail(email));
    }
}