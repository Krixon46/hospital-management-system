package com.hospital.backend.controller;

import com.hospital.backend.dto.DoctorResponse;
import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.service.DoctorService;
import com.hospital.backend.service.PatientService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/doctor")
public class DoctorController {

    private final PatientService patientService;
    private final DoctorService doctorService;

    public DoctorController(PatientService patientService,
                            DoctorService doctorService) {
        this.patientService = patientService;
        this.doctorService = doctorService;
    }

    @GetMapping("/me")
    public ResponseEntity<DoctorResponse> me() {
        String email = currentUserEmail();
        return ResponseEntity.ok(doctorService.getDoctorByEmail(email));
    }

    @GetMapping("/patients")
    public ResponseEntity<List<PatientResponse>> allPatients() {
        return ResponseEntity.ok(patientService.getAllPatients());
    }

    private String currentUserEmail() {
        Authentication authentication = SecurityContextHolder.getContext()
                .getAuthentication();
        return authentication != null ? authentication.getName() : "";
    }
}