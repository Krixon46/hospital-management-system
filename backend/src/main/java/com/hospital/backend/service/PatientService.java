package com.hospital.backend.service;

import com.hospital.backend.dto.PatientRequest;
import com.hospital.backend.dto.PatientResponse;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.exception.DuplicateEmailException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.PatientRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PatientService {

    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;

    public PatientService(PatientRepository patientRepository,
                          UserRepository userRepository,
                          PasswordEncoder passwordEncoder,
                          AppointmentRepository appointmentRepository,
                          DoctorRepository doctorRepository) {
        this.patientRepository = patientRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
    }

    public List<PatientResponse> getAllPatients() {
        return patientRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    /**
     * Returns ONLY patients who have been treated by this doctor (completed appointment or clinical report generated).
     */
    public List<PatientResponse> getPatientsForDoctor(String doctorEmail) {
        var doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        return appointmentRepository
                .findDistinctTreatedPatientsByDoctorId(doctor.getId())
                .stream()
                .map(patientUser -> patientRepository.findByUser_Id(patientUser.getId()).orElse(null))
                .filter(p -> p != null)
                .map(this::toResponse)
                .collect(Collectors.toList());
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
        patient.setMedicalIssue(request.getMedicalIssue() != null ? request.getMedicalIssue() : "");
        patient.setTreatmentStartDate(
                request.getTreatmentStartDate() != null ? request.getTreatmentStartDate() : LocalDate.now());
        patient.setAge(request.getAge() != null ? request.getAge() : 0);
        patient.setGender(request.getGender() != null ? request.getGender() : "Not Specified");
        patient.setIsEmergency(false);
        patient = patientRepository.save(patient);

        // Auto-assign serial Patient ID based on total patients in hospital
        if (patient.getPatientSerialId() == null) {
            long total = patientRepository.count();
            String serialId = "PT-" + String.format("%04d", total);
            patient.setPatientSerialId(serialId);
            patient = patientRepository.save(patient);
        }

        return toResponse(patient);
    }

    @Transactional
    public PatientResponse updatePatient(Long id, PatientRequest request) {
        Patient patient = patientRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Patient not found with id: " + id));

        User user = patient.getUser();
        if (request.getEmail() != null && !request.getEmail().isBlank()
                && !request.getEmail().equalsIgnoreCase(user.getEmail())) {
            if (userRepository.findByEmail(request.getEmail().trim()).isPresent()) {
                throw new DuplicateEmailException("A user with email " + request.getEmail() + " already exists");
            }
            user.setEmail(request.getEmail().trim());
        }

        if (request.getName() != null && !request.getName().isBlank()) {
            user.setName(request.getName().trim());
        }
        userRepository.save(user);

        if (request.getAge() != null) {
            patient.setAge(request.getAge());
        }
        if (request.getGender() != null && !request.getGender().isBlank()) {
            patient.setGender(request.getGender());
        }
        if (request.getMedicalIssue() != null) {
            patient.setMedicalIssue(request.getMedicalIssue());
        }
        if (request.getTreatmentStartDate() != null) {
            patient.setTreatmentStartDate(request.getTreatmentStartDate());
        }

        // Upgrading/updating patient clears the emergency flag so they become a proper registered patient
        patient.setIsEmergency(false);
        patient = patientRepository.save(patient);

        // Auto-assign serial Patient ID based on total patients in hospital
        if (patient.getPatientSerialId() == null) {
            long total = patientRepository.count();
            String serialId = "PT-" + String.format("%04d", total);
            patient.setPatientSerialId(serialId);
            patient = patientRepository.save(patient);
        }

        return toResponse(patient);
    }

    public PatientResponse toResponse(Patient patient) {
        PatientResponse resp = new PatientResponse(
                patient.getId(),
                patient.getUser().getName(),
                patient.getUser().getEmail(),
                patient.getMedicalIssue(),
                patient.getTreatmentStartDate(),
                patient.getUser().getProfilePicUrl(),
                patient.getAge() != null ? patient.getAge() : 32,
                patient.getGender() != null ? patient.getGender() : "Male"
        );
        resp.setIsEmergency(patient.getIsEmergency());
        resp.setPatientSerialId(patient.getPatientSerialId());
        return resp;
    }
}
