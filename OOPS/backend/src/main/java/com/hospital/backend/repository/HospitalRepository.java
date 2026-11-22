package com.hospital.backend.repository;

import com.hospital.backend.entity.Hospital;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface HospitalRepository extends JpaRepository<Hospital, Long> {

    List<Hospital> findByNameContainingIgnoreCaseOrCityContainingIgnoreCase(
            String name, String city);
}
