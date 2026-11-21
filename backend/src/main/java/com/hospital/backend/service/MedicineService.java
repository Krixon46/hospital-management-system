package com.hospital.backend.service;

import com.hospital.backend.dto.MedicineRequest;
import com.hospital.backend.dto.MedicineResponse;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.Medicine;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.MedicineRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MedicineService {

    private final MedicineRepository medicineRepository;
    private final HospitalRepository hospitalRepository;

    public MedicineService(MedicineRepository medicineRepository,
                           HospitalRepository hospitalRepository) {
        this.medicineRepository = medicineRepository;
        this.hospitalRepository = hospitalRepository;
    }

    public List<MedicineResponse> getAllMedicines() {
        return medicineRepository.findAllByOrderByNameAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public MedicineResponse addMedicine(MedicineRequest request) {
        Medicine medicine = new Medicine();
        medicine.setName(request.getName());
        medicine.setDescription(request.getDescription());
        medicine.setCategory(request.getCategory());
        medicine.setQuantity(request.getQuantity() != null ? request.getQuantity() : 0);
        medicine.setStockStatus(request.getStockStatus() != null ? request.getStockStatus() : "IN_STOCK");
        medicine.setExpiryDate(request.getExpiryDate());

        if (request.getHospitalId() != null) {
            Hospital hospital = hospitalRepository.findById(request.getHospitalId()).orElse(null);
            medicine.setHospital(hospital);
        }

        medicine = medicineRepository.save(medicine);
        return toResponse(medicine);
    }

    @Transactional
    public MedicineResponse updateMedicine(Long id, MedicineRequest request) {
        Medicine medicine = medicineRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Medicine not found with id: " + id));

        medicine.setName(request.getName());
        if (request.getDescription() != null) medicine.setDescription(request.getDescription());
        if (request.getCategory() != null) medicine.setCategory(request.getCategory());
        if (request.getQuantity() != null) medicine.setQuantity(request.getQuantity());
        if (request.getStockStatus() != null) medicine.setStockStatus(request.getStockStatus());
        if (request.getExpiryDate() != null) medicine.setExpiryDate(request.getExpiryDate());

        if (request.getHospitalId() != null) {
            Hospital hospital = hospitalRepository.findById(request.getHospitalId()).orElse(null);
            medicine.setHospital(hospital);
        }

        medicine = medicineRepository.save(medicine);
        return toResponse(medicine);
    }

    public long countMedicines() {
        return medicineRepository.count();
    }

    private MedicineResponse toResponse(Medicine medicine) {
        return new MedicineResponse(
                medicine.getId(),
                medicine.getName(),
                medicine.getDescription(),
                medicine.getCategory(),
                medicine.getQuantity(),
                medicine.getStockStatus(),
                medicine.getExpiryDate(),
                medicine.getHospital() != null ? medicine.getHospital().getId() : null,
                medicine.getHospital() != null ? medicine.getHospital().getName() : null,
                medicine.getCreatedAt(),
                medicine.getUpdatedAt()
        );
    }
}
