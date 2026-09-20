package com.hospital.backend.service;

import com.hospital.backend.dto.HospitalRequest;
import com.hospital.backend.dto.HospitalResponse;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.exception.DuplicateEmailException;
import com.hospital.backend.repository.HospitalRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HospitalService {

    private final HospitalRepository hospitalRepository;

    public HospitalService(HospitalRepository hospitalRepository) {
        this.hospitalRepository = hospitalRepository;
    }

    public List<HospitalResponse> getAllHospitals() {
        return hospitalRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public long countHospitals() {
        return hospitalRepository.count();
    }

    public List<HospitalResponse> searchHospitals(String query) {
        if (query == null || query.isBlank()) {
            return getAllHospitals();
        }
        return hospitalRepository
                .findByNameContainingIgnoreCaseOrCityContainingIgnoreCase(query, query)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public HospitalResponse addHospital(HospitalRequest request) {
        Hospital hospital = new Hospital();
        hospital.setName(request.getName());
        hospital.setAddress(request.getAddress());
        hospital.setCity(request.getCity());
        hospital.setPhone(request.getPhone());
        hospital.setDepartments(request.getDepartments());
        hospital.setServicesOffered(request.getServicesOffered());
        hospital.setIs24Hours(request.isIs24Hours());
        hospital = hospitalRepository.save(hospital);
        return toResponse(hospital);
    }

    private HospitalResponse toResponse(Hospital hospital) {
        return new HospitalResponse(
                hospital.getId(),
                hospital.getName(),
                hospital.getAddress(),
                hospital.getCity(),
                hospital.getPhone(),
                hospital.getDepartments(),
                hospital.getServicesOffered(),
                hospital.isIs24Hours()
        );
    }
}
