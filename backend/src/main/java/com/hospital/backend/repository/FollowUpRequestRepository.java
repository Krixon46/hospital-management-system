package com.hospital.backend.repository;

import com.hospital.backend.entity.FollowUpRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface FollowUpRequestRepository extends JpaRepository<FollowUpRequest, Long> {
    List<FollowUpRequest> findByDoctor_IdOrderByCreatedAtDesc(Long doctorId);
    List<FollowUpRequest> findByStatusOrderByCreatedAtDesc(String status);
    List<FollowUpRequest> findAllByOrderByCreatedAtDesc();
}

