package com.hospital.backend.service;

import com.hospital.backend.dto.DoctorSearchResponse;
import com.hospital.backend.dto.ServiceCategoryResponse;
import com.hospital.backend.entity.ServiceCategory;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.ServiceCategoryRepository;
import org.springframework.stereotype.Service;

import java.util.Arrays;
import java.util.List;

@Service
public class ServiceCategoryService {

    private final ServiceCategoryRepository serviceCategoryRepository;
    private final DoctorService doctorService;

    public ServiceCategoryService(ServiceCategoryRepository serviceCategoryRepository,
                                  DoctorService doctorService) {
        this.serviceCategoryRepository = serviceCategoryRepository;
        this.doctorService = doctorService;
    }

    public List<ServiceCategoryResponse> getAllCategories() {
        return serviceCategoryRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<DoctorSearchResponse> getDoctorsByCategory(String slug) {
        ServiceCategory category = serviceCategoryRepository.findBySlug(slug)
                .orElseThrow(() -> new NotFoundException(
                        "Service category not found: " + slug));

        List<String> departments = Arrays.stream(
                        category.getRelatedDepartments().split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .toList();

        return doctorService.getDoctorsByDepartments(departments);
    }

    private ServiceCategoryResponse toResponse(ServiceCategory category) {
        return new ServiceCategoryResponse(
                category.getId(),
                category.getName(),
                category.getSlug(),
                category.getDescription(),
                category.getIconName(),
                category.getRelatedDepartments()
        );
    }
}
