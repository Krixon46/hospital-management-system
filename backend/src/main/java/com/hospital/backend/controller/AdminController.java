package com.hospital.backend.controller;

import com.hospital.backend.dto.*;
import com.hospital.backend.service.AppointmentService;
import com.hospital.backend.service.DoctorService;
import com.hospital.backend.service.HospitalService;
import com.hospital.backend.service.InventoryManagerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final DoctorService doctorService;
    private final HospitalService hospitalService;
    private final AppointmentService appointmentService;
    private final InventoryManagerService inventoryManagerService;
    private final com.hospital.backend.service.ReceptionistService receptionistService;
    private final com.hospital.backend.service.DoctorScheduleService doctorScheduleService;

    public AdminController(DoctorService doctorService,
                           HospitalService hospitalService,
                           AppointmentService appointmentService,
                           InventoryManagerService inventoryManagerService,
                           com.hospital.backend.service.ReceptionistService receptionistService,
                           com.hospital.backend.service.DoctorScheduleService doctorScheduleService) {
        this.doctorService = doctorService;
        this.hospitalService = hospitalService;
        this.appointmentService = appointmentService;
        this.inventoryManagerService = inventoryManagerService;
        this.receptionistService = receptionistService;
        this.doctorScheduleService = doctorScheduleService;
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> stats() {
        return ResponseEntity.ok(Map.of(
                "doctors", doctorService.countDoctors(),
                "receptionists", receptionistService.countReceptionists(),
                "inventoryManagers", inventoryManagerService.countManagers(),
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

    @GetMapping("/receptionists")
    public ResponseEntity<List<ReceptionistResponse>> listReceptionists() {
        return ResponseEntity.ok(receptionistService.getAllReceptionists());
    }

    @PostMapping("/receptionists")
    public ResponseEntity<ReceptionistResponse> addReceptionist(
            @Valid @RequestBody ReceptionistRequest request) {
        ReceptionistResponse created = receptionistService.addReceptionist(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/receptionists/{id}")
    public ResponseEntity<ReceptionistResponse> updateReceptionist(
            @PathVariable Long id,
            @Valid @RequestBody ReceptionistRequest request) {
        ReceptionistResponse updated = receptionistService.updateReceptionist(id, request);
        return ResponseEntity.ok(updated);
    }

    @GetMapping("/inventory-managers")
    public ResponseEntity<List<InventoryManagerResponse>> listInventoryManagers() {
        return ResponseEntity.ok(inventoryManagerService.getAllManagers());
    }

    @PostMapping("/inventory-managers")
    public ResponseEntity<InventoryManagerResponse> addInventoryManager(
            @Valid @RequestBody InventoryManagerRequest request) {
        InventoryManagerResponse created = inventoryManagerService.addManager(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/inventory-managers/{id}")
    public ResponseEntity<InventoryManagerResponse> updateInventoryManager(
            @PathVariable Long id,
            @Valid @RequestBody InventoryManagerRequest request) {
        InventoryManagerResponse updated = inventoryManagerService.updateManager(id, request);
        return ResponseEntity.ok(updated);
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

    @PutMapping("/hospitals/{id}")
    public ResponseEntity<HospitalResponse> updateHospital(
            @PathVariable Long id,
            @Valid @RequestBody HospitalRequest request) {
        HospitalResponse updated = hospitalService.updateHospital(id, request);
        return ResponseEntity.ok(updated);
    }

    @PostMapping("/hospitals/{id}/stamp")
    public ResponseEntity<Map<String, String>> uploadStamp(
            @PathVariable Long id,
            @RequestParam("file") MultipartFile file) throws IOException {
        String url = hospitalService.uploadHospitalStamp(id, file);
        return ResponseEntity.ok(Map.of("url", url));
    }

    @GetMapping("/schedule-requests")
    public ResponseEntity<List<com.hospital.backend.dto.DoctorScheduleRequestDTO>> listScheduleRequests() {
        return ResponseEntity.ok(doctorScheduleService.getAllRequests());
    }

    @PutMapping("/schedule-requests/{id}/approve")
    public ResponseEntity<com.hospital.backend.dto.DoctorScheduleRequestDTO> approveScheduleRequest(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("adminNotes") : null;
        return ResponseEntity.ok(doctorScheduleService.approveRequest(id, notes));
    }

    @PutMapping("/schedule-requests/{id}/reject")
    public ResponseEntity<com.hospital.backend.dto.DoctorScheduleRequestDTO> rejectScheduleRequest(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, String> body) {
        String notes = body != null ? body.get("adminNotes") : null;
        return ResponseEntity.ok(doctorScheduleService.rejectRequest(id, notes));
    }
}