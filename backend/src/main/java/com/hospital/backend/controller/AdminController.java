package com.hospital.backend.controller;

import com.hospital.backend.dto.*;
import com.hospital.backend.service.AppointmentService;
import com.hospital.backend.service.DoctorService;
import com.hospital.backend.service.HospitalService;
import com.hospital.backend.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DoctorService doctorService;
    private final PatientService patientService;
    private final HospitalService hospitalService;
    private final AppointmentService appointmentService;

    public AdminController(DoctorService doctorService,
                           PatientService patientService,
                           HospitalService hospitalService,
                           AppointmentService appointmentService) {
        this.doctorService = doctorService;
        this.patientService = patientService;
        this.hospitalService = hospitalService;
        this.appointmentService = appointmentService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats() {
        return ResponseEntity.ok(Map.of(
                "doctors", doctorService.countDoctors(),
                "patients", patientService.countPatients(),
                "hospitals", hospitalService.countHospitals(),
                "appointments", appointmentService.countAppointments()
        ));
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorResponse>> listDoctors() {
        return ResponseEntity.ok(doctorService.getAllDoctors());
    }

    @PostMapping("/doctors")
    public ResponseEntity<DoctorResponse> addDoctor(
            @Valid @RequestBody DoctorRequest request) {
        DoctorResponse created = doctorService.addDoctor(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/patients")
    public ResponseEntity<List<PatientResponse>> listPatients() {
        return ResponseEntity.ok(patientService.getAllPatients());
    }

    @PostMapping("/patients")
    public ResponseEntity<PatientResponse> addPatient(
            @Valid @RequestBody PatientRequest request) {
        PatientResponse created = patientService.addPatient(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping("/hospitals")
    public ResponseEntity<List<HospitalResponse>> listHospitals() {
        return ResponseEntity.ok(hospitalService.getAllHospitals());
    }

    @PostMapping("/hospitals")
    public ResponseEntity<HospitalResponse> addHospital(
            @Valid @RequestBody HospitalRequest request) {
        HospitalResponse created = hospitalService.addHospital(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }
}