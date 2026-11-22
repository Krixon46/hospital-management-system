package com.hospital.backend.service;

import com.hospital.backend.dto.HospitalRequest;
import com.hospital.backend.dto.HospitalResponse;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.HospitalRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Service
public class HospitalService {

    private final HospitalRepository hospitalRepository;
    private final FileUploadService fileUploadService;

    public HospitalService(HospitalRepository hospitalRepository,
                           FileUploadService fileUploadService) {
        this.hospitalRepository = hospitalRepository;
        this.fileUploadService = fileUploadService;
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

    public HospitalResponse updateHospital(Long id, HospitalRequest request) {
        Hospital hospital = hospitalRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Hospital not found"));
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

    public String uploadHospitalStamp(Long id, MultipartFile file) throws IOException {
        Hospital hospital = hospitalRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Hospital not found"));
        String url = fileUploadService.uploadFile(file, "stamps");
        hospital.setOfficialStampUrl(url);
        hospitalRepository.save(hospital);
        return url;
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
                hospital.isIs24Hours(),
                hospital.getOfficialStampUrl()
        );
    }
}
