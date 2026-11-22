package com.hospital.backend.repository;

import com.hospital.backend.entity.Report;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface ReportRepository extends JpaRepository<Report, Long> {

    Optional<Report> findByAppointment_Id(Long appointmentId);

    List<Report> findByAppointment_Patient_IdOrderByCreatedAtDesc(Long patientId);

    List<Report> findByAppointment_Doctor_IdOrderByCreatedAtDesc(Long doctorId);
}
