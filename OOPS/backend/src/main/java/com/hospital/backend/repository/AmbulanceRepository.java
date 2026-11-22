package com.hospital.backend.repository;

import com.hospital.backend.entity.Ambulance;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface AmbulanceRepository extends JpaRepository<Ambulance, Long> {
    List<Ambulance> findByStatus(String status);
    Optional<Ambulance> findFirstByStatus(String status);
    Optional<Ambulance> findByVehicleNumber(String vehicleNumber);
    long countByStatus(String status);
}

