package com.hospital.backend.service;

import com.hospital.backend.dto.PatientRequest;
import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.exception.DuplicateEmailException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.PatientRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public PatientService(PatientRepository patientRepository,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder) {
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<PatientResponse> getAllPatients() {
        return patientRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public long countPatients() {
        return patientRepository.count();
    }

    public PatientResponse getPatientByEmail(String email) {
        Patient patient = patientRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Patient profile not found"));
        return toResponse(patient);
    }

    @Transactional
    public PatientResponse addPatient(PatientRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateEmailException(
                    "A user with email " + request.getEmail() + " already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(DoctorService.DEFAULT_PASSWORD));
        user.setRole(Role.PATIENT);
        user = userRepository.save(user);

        Patient patient = new Patient();
        patient.setUser(user);
        patient.setMedicalIssue(request.getMedicalIssue());
        patient.setTreatmentStartDate(request.getTreatmentStartDate());
        patient = patientRepository.save(patient);

        return toResponse(patient);
    }

    private PatientResponse toResponse(Patient patient) {
        return new PatientResponse(
                patient.getId(),
                patient.getUser().getName(),
                patient.getUser().getEmail(),
                patient.getMedicalIssue(),
                patient.getTreatmentStartDate(),
                patient.getUser().getProfilePicUrl()
        );
    }
}