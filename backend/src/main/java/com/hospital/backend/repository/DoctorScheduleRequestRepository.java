package com.hospital.backend.repository;

import com.hospital.backend.entity.DoctorScheduleRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface DoctorScheduleRequestRepository extends JpaRepository<DoctorScheduleRequest, Long> {
    List<DoctorScheduleRequest> findByDoctor_IdOrderByCreatedAtDesc(Long doctorId);
    List<DoctorScheduleRequest> findByStatusOrderByCreatedAtDesc(String status);
    List<DoctorScheduleRequest> findAllByOrderByCreatedAtDesc();
}

