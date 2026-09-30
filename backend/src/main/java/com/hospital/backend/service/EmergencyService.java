package com.hospital.backend.service;

import com.hospital.backend.dto.EmergencyRequestDTO;
import com.hospital.backend.dto.EmergencyResponseDTO;
import com.hospital.backend.entity.EmergencyRequest;
import com.hospital.backend.repository.EmergencyRequestRepository;
import org.springframework.stereotype.Service;

@Service
public class EmergencyService {

    private final EmergencyRequestRepository emergencyRequestRepository;

    public EmergencyService(EmergencyRequestRepository emergencyRequestRepository) {
        this.emergencyRequestRepository = emergencyRequestRepository;
    }

    public EmergencyResponseDTO dispatchAmbulance(EmergencyRequestDTO dto) {
        EmergencyRequest request = new EmergencyRequest();
        request.setName(dto.getName());
        request.setPhone(dto.getPhone());
        request.setLatitude(dto.getLatitude());
        request.setLongitude(dto.getLongitude());
        request.setAddress(dto.getAddress());

        request = emergencyRequestRepository.save(request);

        return new EmergencyResponseDTO(
                "Ambulance dispatched! Emergency services have been notified. Stay calm and stay at your location.",
                "8-12 minutes",
                request.getId()
        );
    }
}
