package com.hospital.backend.repository;

import com.hospital.backend.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface PatientRepository extends JpaRepository<Patient, Long> {

    Optional<Patient> findByUser_Email(String email);

    Optional<Patient> findByUser_Id(Long userId);

    boolean existsByUser_Email(String email);
}
