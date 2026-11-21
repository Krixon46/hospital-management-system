package com.hospital.backend.repository;

import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {

    List<Appointment> findByPatient_IdOrderByAppointmentDateDesc(Long patientId);

    List<Appointment> findByDoctor_IdOrderByAppointmentDateDesc(Long doctorId);

    List<Appointment> findByDoctor_IdAndPatient_IdOrderByAppointmentDateDesc(
            Long doctorId, Long patientId);

    List<Appointment> findAllByOrderByAppointmentDateDesc();

    /**
     * Returns distinct patient User records for a given doctor.
     */
    @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor.id = :doctorId")
    List<User> findDistinctPatientsByDoctorId(@Param("doctorId") Long doctorId);

    /**
     * Returns ONLY patients who have been treated by this doctor (completed appointment or clinical report generated).
     */
    @Query("SELECT DISTINCT a.patient FROM Appointment a WHERE a.doctor.id = :doctorId AND (a.status = com.hospital.backend.enums.AppointmentStatus.COMPLETED OR EXISTS (SELECT r FROM Report r WHERE r.appointment = a))")
    List<User> findDistinctTreatedPatientsByDoctorId(@Param("doctorId") Long doctorId);
}
