package com.hospital.backend.service;

import com.hospital.backend.dto.InventoryManagerRequest;
import com.hospital.backend.dto.InventoryManagerResponse;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.InventoryManager;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.exception.DuplicateEmailException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.InventoryManagerRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class InventoryManagerService {

    public static final String DEFAULT_PASSWORD = "Pass@123";

    private final InventoryManagerRepository inventoryManagerRepository;
    private final UserRepository userRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;

    public InventoryManagerService(InventoryManagerRepository inventoryManagerRepository,
                                    UserRepository userRepository,
                                    HospitalRepository hospitalRepository,
                                    PasswordEncoder passwordEncoder) {
        this.inventoryManagerRepository = inventoryManagerRepository;
        this.userRepository = userRepository;
        this.hospitalRepository = hospitalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<InventoryManagerResponse> getAllManagers() {
        return inventoryManagerRepository.findAll()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    public InventoryManagerResponse getManagerByEmail(String email) {
        InventoryManager manager = inventoryManagerRepository.findByUser_Email(email)
                .orElseThrow(() -> new NotFoundException("Inventory manager profile not found"));
        return toResponse(manager);
    }

    @Transactional
    public InventoryManagerResponse addManager(InventoryManagerRequest request) {
        if (userRepository.findByEmail(request.getEmail()).isPresent()) {
            throw new DuplicateEmailException(
                    "A user with email " + request.getEmail() + " already exists");
        }

        User user = new User();
        user.setName(request.getName());
        user.setEmail(request.getEmail());
        user.setPassword(passwordEncoder.encode(DEFAULT_PASSWORD));
        user.setRole(Role.INVENTORY_MANAGER);
        user = userRepository.save(user);

        InventoryManager manager = new InventoryManager();
        manager.setUser(user);
        manager.setAge(request.getAge());
        manager.setPhoneNumber(request.getPhoneNumber());
        manager.setJoiningDate(request.getJoiningDate());

        if (request.getHospitalId() != null) {
            Hospital campus = hospitalRepository.findById(request.getHospitalId()).orElse(null);
            manager.setCampus(campus);
        }

        manager = inventoryManagerRepository.save(manager);
        return toResponse(manager);
    }

    @Transactional
    public InventoryManagerResponse updateManager(Long id, InventoryManagerRequest request) {
        InventoryManager manager = inventoryManagerRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Inventory manager not found with id: " + id));

        User user = manager.getUser();
        if (request.getName() != null) user.setName(request.getName());
        userRepository.save(user);

        if (request.getAge() != null) manager.setAge(request.getAge());
        if (request.getPhoneNumber() != null) manager.setPhoneNumber(request.getPhoneNumber());
        if (request.getJoiningDate() != null) manager.setJoiningDate(request.getJoiningDate());

        if (request.getHospitalId() != null) {
            Hospital campus = hospitalRepository.findById(request.getHospitalId()).orElse(null);
            manager.setCampus(campus);
        }

        manager = inventoryManagerRepository.save(manager);
        return toResponse(manager);
    }

    public long countManagers() {
        return inventoryManagerRepository.count();
    }

    private InventoryManagerResponse toResponse(InventoryManager manager) {
        return new InventoryManagerResponse(
                manager.getId(),
                manager.getUser().getName(),
                manager.getUser().getEmail(),
                manager.getAge(),
                manager.getPhoneNumber(),
                manager.getJoiningDate(),
                manager.getCampus() != null ? manager.getCampus().getId() : null,
                manager.getCampus() != null ? manager.getCampus().getName() : null,
                manager.getUser().getProfilePicUrl()
        );
    }
}
