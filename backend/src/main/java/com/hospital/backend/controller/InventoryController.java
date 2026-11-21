package com.hospital.backend.controller;

import com.hospital.backend.dto.AmbulanceRequest;
import com.hospital.backend.dto.AmbulanceResponse;
import com.hospital.backend.dto.HospitalResponse;
import com.hospital.backend.dto.InventoryManagerResponse;
import com.hospital.backend.dto.MedicineRequest;
import com.hospital.backend.dto.MedicineResponse;
import com.hospital.backend.entity.Ambulance;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.repository.AmbulanceRepository;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.service.HospitalService;
import com.hospital.backend.service.InventoryManagerService;
import com.hospital.backend.service.MedicineService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final MedicineService medicineService;
    private final InventoryManagerService inventoryManagerService;
    private final HospitalService hospitalService;
    private final AmbulanceRepository ambulanceRepository;
    private final HospitalRepository hospitalRepository;

    public InventoryController(MedicineService medicineService,
                               InventoryManagerService inventoryManagerService,
                               HospitalService hospitalService,
                               AmbulanceRepository ambulanceRepository,
                               HospitalRepository hospitalRepository) {
        this.medicineService = medicineService;
        this.inventoryManagerService = inventoryManagerService;
        this.hospitalService = hospitalService;
        this.ambulanceRepository = ambulanceRepository;
        this.hospitalRepository = hospitalRepository;
    }

    @GetMapping("/medicines")
    public ResponseEntity<List<MedicineResponse>> getAllMedicines() {
        return ResponseEntity.ok(medicineService.getAllMedicines());
    }

    @PostMapping("/medicines")
    public ResponseEntity<MedicineResponse> addMedicine(@Valid @RequestBody MedicineRequest request) {
        MedicineResponse created = medicineService.addMedicine(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @PutMapping("/medicines/{id}")
    public ResponseEntity<MedicineResponse> updateMedicine(@PathVariable Long id,
                                                           @Valid @RequestBody MedicineRequest request) {
        return ResponseEntity.ok(medicineService.updateMedicine(id, request));
    }

    @GetMapping("/profile")
    public ResponseEntity<InventoryManagerResponse> getMyProfile(
            @AuthenticationPrincipal UserDetails userDetails) {
        return ResponseEntity.ok(inventoryManagerService.getManagerByEmail(userDetails.getUsername()));
    }

    @GetMapping("/hospitals")
    public ResponseEntity<List<HospitalResponse>> getHospitals() {
        return ResponseEntity.ok(hospitalService.getAllHospitals());
    }

    // ─── Ambulance Endpoints ───────────────────────────────────────────────────

    @GetMapping("/ambulances")
    public ResponseEntity<List<AmbulanceResponse>> getAmbulances() {
        List<AmbulanceResponse> list = ambulanceRepository.findAll()
                .stream().map(this::toAmbulanceResponse).collect(Collectors.toList());
        return ResponseEntity.ok(list);
    }

    @PostMapping("/ambulances")
    public ResponseEntity<AmbulanceResponse> addAmbulance(@RequestBody AmbulanceRequest req) {
        Ambulance amb = new Ambulance();
        amb.setVehicleNumber(req.getVehicleNumber());
        amb.setStatus(req.getStatus() != null ? req.getStatus() : "AVAILABLE");
        if (req.getHospitalId() != null) {
            hospitalRepository.findById(req.getHospitalId()).ifPresent(amb::setHospital);
        }
        amb = ambulanceRepository.save(amb);
        return ResponseEntity.status(HttpStatus.CREATED).body(toAmbulanceResponse(amb));
    }

    @PutMapping("/ambulances/{id}")
    public ResponseEntity<AmbulanceResponse> updateAmbulance(@PathVariable Long id,
                                                              @RequestBody AmbulanceRequest req) {
        Ambulance amb = ambulanceRepository.findById(id)
                .orElseThrow(() -> new com.hospital.backend.exception.NotFoundException("Ambulance not found"));
        if (req.getVehicleNumber() != null) amb.setVehicleNumber(req.getVehicleNumber());
        if (req.getStatus() != null) amb.setStatus(req.getStatus());
        if (req.getHospitalId() != null) {
            hospitalRepository.findById(req.getHospitalId()).ifPresent(amb::setHospital);
        }
        amb = ambulanceRepository.save(amb);
        return ResponseEntity.ok(toAmbulanceResponse(amb));
    }

    @GetMapping("/ambulances/available-count")
    public ResponseEntity<Map<String, Long>> getAvailableCount() {
        return ResponseEntity.ok(Map.of("available", ambulanceRepository.countByStatus("AVAILABLE"),
                "total", ambulanceRepository.count()));
    }

    private AmbulanceResponse toAmbulanceResponse(Ambulance a) {
        return new AmbulanceResponse(
                a.getId(),
                a.getVehicleNumber(),
                a.getStatus(),
                a.getHospital() != null ? a.getHospital().getId() : null,
                a.getHospital() != null ? a.getHospital().getName() : null,
                a.getLastUpdated()
        );
    }
}
