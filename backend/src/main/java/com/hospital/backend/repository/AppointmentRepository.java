package com.hospital.backend.repository;

import com.hospital.backend.entity.Appointment;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatient_IdOrderByAppointmentDateDesc(Long patientId);

    List<Appointment> findByDoctor_IdOrderByAppointmentDateDesc(Long doctorId);

    List<Appointment> findByDoctor_IdAndPatient_IdOrderByAppointmentDateDesc(
            Long doctorId, Long patientId);
}
