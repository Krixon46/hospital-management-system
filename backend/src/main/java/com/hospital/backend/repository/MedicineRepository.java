package com.hospital.backend.repository;

import com.hospital.backend.entity.Medicine;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MedicineRepository extends JpaRepository<Medicine, Long> {
    List<Medicine> findAllByOrderByNameAsc();
    List<Medicine> findByHospital_IdOrderByNameAsc(Long hospitalId);
}
