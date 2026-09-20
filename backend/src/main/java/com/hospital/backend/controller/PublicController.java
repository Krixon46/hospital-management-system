package com.hospital.backend.controller;

import com.hospital.backend.dto.DoctorSearchResponse;
import com.hospital.backend.dto.HospitalResponse;
import com.hospital.backend.dto.ServiceCategoryResponse;
import com.hospital.backend.service.DoctorService;
import com.hospital.backend.service.HospitalService;
import com.hospital.backend.service.ServiceCategoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final DoctorService doctorService;
    private final HospitalService hospitalService;
    private final ServiceCategoryService serviceCategoryService;

    public PublicController(DoctorService doctorService,
                            HospitalService hospitalService,
                            ServiceCategoryService serviceCategoryService) {
        this.doctorService = doctorService;
        this.hospitalService = hospitalService;
        this.serviceCategoryService = serviceCategoryService;
    }

    @GetMapping("/doctors")
    public ResponseEntity<List<DoctorSearchResponse>> searchDoctors(
            @RequestParam(name = "q", required = false, defaultValue = "") String query) {
        return ResponseEntity.ok(doctorService.searchDoctors(query));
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
}
