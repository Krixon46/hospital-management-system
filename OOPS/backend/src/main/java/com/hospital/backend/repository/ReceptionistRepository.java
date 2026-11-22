package com.hospital.backend.repository;

import com.hospital.backend.entity.Receptionist;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ReceptionistRepository extends JpaRepository<Receptionist, Long> {
    Optional<Receptionist> findByUser_Email(String email);
    Optional<Receptionist> findByUser_Id(Long userId);
}
