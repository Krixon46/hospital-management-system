package com.hospital.backend.repository;

import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.AppointmentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.time.LocalTime;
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

    /**
     * Find all booked appointment times for a doctor on a given date (for slot availability).
     */
    @Query("SELECT a.appointmentTime FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date AND a.status != com.hospital.backend.enums.AppointmentStatus.CANCELLED")
    List<LocalTime> findBookedTimesByDoctorAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    /**
     * Find checked-in appointments for a doctor on a date ordered by queue position.
     */
    @Query("SELECT a FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date AND a.checkedIn = true ORDER BY a.queuePosition ASC")
    List<Appointment> findCheckedInQueueByDoctorAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);

    /**
     * Max queue position for a doctor on a date.
     */
    @Query("SELECT COALESCE(MAX(a.queuePosition), 0) FROM Appointment a WHERE a.doctor.id = :doctorId AND a.appointmentDate = :date AND a.checkedIn = true")
    Integer findMaxQueuePositionByDoctorAndDate(@Param("doctorId") Long doctorId, @Param("date") LocalDate date);
}

