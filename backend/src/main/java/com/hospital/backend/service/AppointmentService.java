package com.hospital.backend.service;

import com.hospital.backend.dto.AppointmentRequest;
import com.hospital.backend.dto.AppointmentResponse;
import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.AppointmentStatus;
import com.hospital.backend.enums.AppointmentType;
import com.hospital.backend.exception.BadRequestException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Random;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final HospitalRepository hospitalRepository;
    private final Random random = new Random();

    public AppointmentService(AppointmentRepository appointmentRepository,
                              UserRepository userRepository,
                              DoctorRepository doctorRepository,
                              HospitalRepository hospitalRepository) {
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.hospitalRepository = hospitalRepository;
    }

    private String generateBookingId() {
        String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
        String randomPart = String.format("%04d", random.nextInt(10000));
        return "BK-" + datePart + "-" + randomPart;
    }

    @Transactional
    public AppointmentResponse bookAppointment(AppointmentRequest request,
                                               String patientEmail) {
        User patient = userRepository.findByEmail(patientEmail)
                .orElseThrow(() -> new NotFoundException("Patient not found"));

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        Hospital hospital = null;
        if (request.getHospitalId() != null) {
            hospital = hospitalRepository.findById(request.getHospitalId())
                    .orElse(null);
        }

        if (request.getAppointmentDate() == null) {
            throw new BadRequestException("Appointment date is required");
        }

        AppointmentType type;
        try {
            type = request.getType() != null
                    ? AppointmentType.valueOf(request.getType().toUpperCase())
                    : AppointmentType.GENERAL;
        } catch (IllegalArgumentException e) {
            type = AppointmentType.GENERAL;
        }

        Appointment appointment = new Appointment();
        appointment.setBookingId(generateBookingId());
        appointment.setPatient(patient);
        appointment.setDoctor(doctor);
        appointment.setHospital(hospital);
        appointment.setAppointmentDate(request.getAppointmentDate());
        appointment.setAppointmentTime(request.getAppointmentTime());
        appointment.setType(type);
        appointment.setStatus(AppointmentStatus.SCHEDULED);
        appointment.setNotes(request.getNotes());

        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    public List<AppointmentResponse> getPatientAppointments(String email) {
        User patient = userRepository.findByEmail(email)
                .orElseThrow(() -> new NotFoundException("Patient not found"));
        return appointmentRepository
                .findByPatient_IdOrderByAppointmentDateDesc(patient.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<AppointmentResponse> getDoctorAppointments(String email) {
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        return appointmentRepository
                .findByDoctor_IdOrderByAppointmentDateDesc(doctor.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public List<AppointmentResponse> getAppointmentsForDoctorAndPatient(
            String doctorEmail, Long patientId) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        return appointmentRepository
                .findByDoctor_IdAndPatient_IdOrderByAppointmentDateDesc(
                        doctor.getId(), patientId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AppointmentResponse updateStatus(Long appointmentId, String status,
                                             String doctorEmail) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found"));

        if (!appointment.getDoctor().getId().equals(doctor.getId())) {
            throw new BadRequestException(
                    "You can only update your own appointments");
        }

        try {
            appointment.setStatus(AppointmentStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status: " + status);
        }

        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    public long countAppointments() {
        return appointmentRepository.count();
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        return new AppointmentResponse(
                appointment.getId(),
                appointment.getBookingId(),
                appointment.getPatient().getName(),
                appointment.getPatient().getEmail(),
                appointment.getDoctor().getUser().getName(),
                appointment.getDoctor().getDepartment(),
                appointment.getDoctor().getId(),
                appointment.getHospital() != null
                        ? appointment.getHospital().getName() : null,
                appointment.getAppointmentDate(),
                appointment.getAppointmentTime(),
                appointment.getType().name(),
                appointment.getStatus().name(),
                appointment.getNotes()
        );
    }
}
