package com.hospital.backend.repository;

import com.hospital.backend.entity.InventoryManager;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface InventoryManagerRepository extends JpaRepository<InventoryManager, Long> {
    Optional<InventoryManager> findByUser_Email(String email);
}
