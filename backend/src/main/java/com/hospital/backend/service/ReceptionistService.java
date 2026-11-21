package com.hospital.backend.service;

import com.hospital.backend.dto.ReceptionistRequest;
import com.hospital.backend.dto.ReceptionistResponse;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.Receptionist;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.exception.DuplicateEmailException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.ReceptionistRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ReceptionistService {

    public static final String DEFAULT_PASSWORD = "Pass@123";

    private final ReceptionistRepository receptionistRepository;
    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;

    public ReceptionistService(ReceptionistRepository receptionistRepository,
                               UserRepository userRepository,
                               HospitalRepository hospitalRepository,
                               PasswordEncoder passwordEncoder) {
        this.receptionistRepository = receptionistRepository;
        this.userRepository = userRepository;
        this.hospitalRepository = hospitalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<ReceptionistResponse> getAllReceptionists() {
        return receptionistRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public ReceptionistResponse getReceptionistByEmail(String email) {
        Receptionist receptionist = receptionistRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Receptionist profile not found"));
        return toResponse(receptionist);
    }

    public long countReceptionists() {
        return receptionistRepository.count();
    }

    @Transactional
    public ReceptionistResponse addReceptionist(ReceptionistRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateEmailException(
                    "A user with email " + request.getEmail() + " already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(DEFAULT_PASSWORD));
        user.setRole(Role.RECEPTIONIST);
        user = userRepository.save(user);

        Receptionist receptionist = new Receptionist();
        receptionist.setUser(user);
        receptionist.setAge(request.getAge());
        receptionist.setPhoneNumber(request.getPhoneNumber());
        receptionist.setJoiningDate(request.getJoiningDate());

        if (request.getHospitalId() != null) {
            Hospital campus = hospitalRepository.findById(request.getHospitalId()).orElse(null);
            receptionist.setCampus(campus);
        }

        receptionist = receptionistRepository.save(receptionist);
        return toResponse(receptionist);
    }

    @Transactional
    public ReceptionistResponse updateReceptionist(Long id, ReceptionistRequest request) {
        Receptionist receptionist = receptionistRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Receptionist not found with id: " + id));

        User user = receptionist.getUser();
        if (request.getName() != null) user.setName(request.getName());
        userRepository.save(user);

        if (request.getAge() != null) receptionist.setAge(request.getAge());
        if (request.getPhoneNumber() != null) receptionist.setPhoneNumber(request.getPhoneNumber());
        if (request.getJoiningDate() != null) receptionist.setJoiningDate(request.getJoiningDate());

        if (request.getHospitalId() != null) {
            Hospital campus = hospitalRepository.findById(request.getHospitalId()).orElse(null);
            receptionist.setCampus(campus);
        }

        receptionist = receptionistRepository.save(receptionist);
        return toResponse(receptionist);
    }

    private ReceptionistResponse toResponse(Receptionist receptionist) {
        ReceptionistResponse r = new ReceptionistResponse();
        r.setId(receptionist.getId());
        r.setName(receptionist.getUser().getName());
        r.setEmail(receptionist.getUser().getEmail());
        r.setAge(receptionist.getAge());
        r.setPhoneNumber(receptionist.getPhoneNumber());
        r.setJoiningDate(receptionist.getJoiningDate());
        if (receptionist.getCampus() != null) {
            r.setCampusId(receptionist.getCampus().getId());
            r.setCampusName(receptionist.getCampus().getName());
        }
        return r;
    }
}
