package com.hospital.backend.service;

import com.hospital.backend.dto.DoctorRequest;
import com.hospital.backend.dto.DoctorResponse;
import com.hospital.backend.dto.DoctorSearchResponse;
import com.hospital.backend.dto.DoctorSuggestResponse;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.exception.BadRequestException;
import com.hospital.backend.exception.DuplicateEmailException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Set;

@Service
public class DoctorService {

    private static final Set<String> ALLOWED_DEPARTMENTS =
            Set.of("Cardiologist", "Neurologist", "General Physician",
                    "Pediatrician", "Gynecologist", "Preventive Medicine",
                    "Emergency Medicine");

    // Default password for accounts created by an admin. Matches the seeded users.
    public static final String DEFAULT_PASSWORD = "1234";

    private final DoctorRepository doctorRepository;
    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;

    public DoctorService(DoctorRepository doctorRepository,
                         UserRepository userRepository,
                         HospitalRepository hospitalRepository,
                         PasswordEncoder passwordEncoder) {
        this.doctorRepository = doctorRepository;
        this.userRepository = userRepository;
        this.hospitalRepository = hospitalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<DoctorResponse> getAllDoctors() {
        return doctorRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public long countDoctors() {
        return doctorRepository.count();
    }

    public DoctorResponse getDoctorByEmail(String email) {
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor profile not found"));
        return toResponse(doctor);
    }

    @Transactional
    public DoctorResponse addDoctor(DoctorRequest request) {
        if (!ALLOWED_DEPARTMENTS.contains(request.getDepartment())) {
            throw new BadRequestException(
                    "Department must be one of: Cardiologist, Neurologist, General Physician, Pediatrician, Gynecologist, Preventive Medicine, Emergency Medicine");
        }

        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateEmailException(
                    "A user with email " + request.getEmail() + " already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(DEFAULT_PASSWORD));
        user.setRole(Role.DOCTOR);
        user = userRepository.save(user);

        Doctor doctor = new Doctor();
        doctor.setUser(user);
        doctor.setDepartment(request.getDepartment());
        doctor.setDegree(request.getDegree());
        doctor.setYearsOfExperience(request.getYearsOfExperience());
        doctor.setWorkingDays("MON,TUE,WED,THU,FRI,SAT");
        doctor.setShiftBlock("MORNING");

        if (request.getHospitalId() != null) {
            hospitalRepository.findById(request.getHospitalId()).ifPresent(doctor::setHospital);
        }

        doctor = doctorRepository.save(doctor);

        return toResponse(doctor);
    }

    @Transactional
    public DoctorResponse updateDoctorHospital(String email, Long hospitalId) {
        Doctor doctor = doctorRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        if (hospitalId != null) {
            Hospital hospital = hospitalRepository.findById(hospitalId)
                    .orElseThrow(() -> new NotFoundException("Hospital not found"));
            doctor.setHospital(hospital);
        } else {
            doctor.setHospital(null);
        }

        doctor = doctorRepository.save(doctor);
        return toResponse(doctor);
    }

    public List<DoctorSearchResponse> searchDoctors(String query) {
        if (query == null || query.isBlank()) {
            return doctorRepository.findAll()
                    .stream()
                    .map(this::toSearchResponse)
                    .toList();
        }
        return doctorRepository
                .findByUser_NameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(
                        query, query)
                .stream()
                .map(this::toSearchResponse)
                .toList();
    }

    public List<DoctorSearchResponse> getDoctorsByDepartments(List<String> departments) {
        return doctorRepository.findByDepartmentIn(departments)
                .stream()
                .map(this::toSearchResponse)
                .toList();
    }

    public List<DoctorSuggestResponse> suggestDoctors(String query) {
        String cleanQuery = query;
        // Strip "Dr." or "Dr " prefix so users can type "Dr. R" and match "Rahul"
        if (cleanQuery != null) {
            cleanQuery = cleanQuery.trim();
            if (cleanQuery.toLowerCase().startsWith("dr.")) {
                cleanQuery = cleanQuery.substring(3).trim();
            } else if (cleanQuery.toLowerCase().startsWith("dr ")) {
                cleanQuery = cleanQuery.substring(3).trim();
            }
        }

        List<Doctor> doctors;
        if (cleanQuery == null || cleanQuery.isBlank()) {
            doctors = doctorRepository.findAll();
        } else {
            doctors = doctorRepository
                    .findByUser_NameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(
                            cleanQuery, cleanQuery);
        }

        return doctors.stream()
                .map(d -> new DoctorSuggestResponse(
                        d.getId(),
                        d.getUser().getName(),
                        d.getDepartment(),
                        d.getHospital() != null ? d.getHospital().getName() : null
                ))
                .toList();
    }

    private DoctorResponse toResponse(Doctor doctor) {
        Hospital h = doctor.getHospital();
        DoctorResponse resp = new DoctorResponse(
                doctor.getId(),
                doctor.getUser().getName(),
                doctor.getUser().getEmail(),
                doctor.getDepartment(),
                doctor.getDegree(),
                doctor.getYearsOfExperience(),
                doctor.getUser().getProfilePicUrl(),
                doctor.getSignatureUrl(),
                h != null ? h.getId() : null,
                h != null ? h.getName() : null,
                h != null ? h.getCity() : null,
                h != null ? h.getAddress() : null
        );
        resp.setWorkingDays(doctor.getWorkingDays() != null ? doctor.getWorkingDays() : "MON,TUE,WED,THU,FRI,SAT");
        resp.setShiftBlock(doctor.getShiftBlock() != null ? doctor.getShiftBlock() : "MORNING");
        return resp;
    }

    private DoctorSearchResponse toSearchResponse(Doctor doctor) {
        Hospital h = doctor.getHospital();
        DoctorSearchResponse resp = new DoctorSearchResponse(
                doctor.getId(),
                doctor.getUser().getName(),
                doctor.getDepartment(),
                doctor.getDegree(),
                doctor.getYearsOfExperience(),
                h != null ? h.getId() : null,
                h != null ? h.getName() : null,
                h != null ? h.getCity() : null,
                doctor.getUser().getProfilePicUrl()
        );
        resp.setWorkingDays(doctor.getWorkingDays() != null ? doctor.getWorkingDays() : "MON,TUE,WED,THU,FRI,SAT");
        resp.setShiftBlock(doctor.getShiftBlock() != null ? doctor.getShiftBlock() : "MORNING");
        return resp;
    }
}