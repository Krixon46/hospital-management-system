package com.hospital.backend.controller;

import com.hospital.backend.dto.*;
import com.hospital.backend.service.DoctorService;
import com.hospital.backend.service.EmergencyService;
import com.hospital.backend.service.HospitalService;
import com.hospital.backend.service.ServiceCategoryService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final DoctorService doctorService;
    private final HospitalService hospitalService;
    private final ServiceCategoryService serviceCategoryService;
    private final EmergencyService emergencyService;
    private final com.hospital.backend.service.SlotService slotService;

    public PublicController(DoctorService doctorService,
                            HospitalService hospitalService,
                            ServiceCategoryService serviceCategoryService,
                            EmergencyService emergencyService,
                            com.hospital.backend.service.SlotService slotService) {
        this.doctorService = doctorService;
        this.hospitalService = hospitalService;
        this.serviceCategoryService = serviceCategoryService;
        this.emergencyService = emergencyService;
        this.slotService = slotService;
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorSearchResponse>> searchDoctors(
            @RequestParam(name = "q", required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(doctorService.searchDoctors(query));
    }

    @GetMapping("/doctors/suggest")
    public ResponseEntity<List<DoctorSuggestResponse>> suggestDoctors(
            @RequestParam(name = "q", required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(doctorService.suggestDoctors(query));
    }

    @GetMapping("/hospitals")
    public ResponseEntity<List<HospitalResponse>> searchHospitals(
            @RequestParam(name = "q", required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(hospitalService.searchHospitals(query));
    }

    @GetMapping("/services")
    public ResponseEntity<List<ServiceCategoryResponse>> listServices() {
        return ResponseEntity.ok(serviceCategoryService.getAllCategories());
    }

    @GetMapping("/services/{slug}/doctors")
    public ResponseEntity<List<DoctorSearchResponse>> doctorsByService(
            @PathVariable String slug) {
        return ResponseEntity.ok(serviceCategoryService.getDoctorsByCategory(slug));
    }

    @PostMapping("/emergency")
    public ResponseEntity<EmergencyResponseDTO> submitEmergency(
            @Valid @RequestBody EmergencyRequestDTO request) {
        return ResponseEntity.ok(emergencyService.dispatchAmbulance(request));
    }

    @GetMapping("/doctors/{doctorId}/slots")
    public ResponseEntity<AvailableSlotsResponse> getDoctorSlots(
            @PathVariable Long doctorId,
            @RequestParam(name = "date", required = false) String dateStr) {
        java.time.LocalDate date = (dateStr != null && !dateStr.isBlank())
                ? java.time.LocalDate.parse(dateStr)
                : java.time.LocalDate.now();
        return ResponseEntity.ok(slotService.getAvailableSlots(doctorId, date));
    }
}
