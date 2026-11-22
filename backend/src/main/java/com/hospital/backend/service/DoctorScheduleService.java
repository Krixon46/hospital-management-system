package com.hospital.backend.service;

import com.hospital.backend.dto.DoctorScheduleRequestDTO;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.DoctorScheduleRequest;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.DoctorScheduleRequestRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class DoctorScheduleService {

    private final DoctorScheduleRequestRepository scheduleRequestRepository;
    private final DoctorRepository doctorRepository;

    public DoctorScheduleService(DoctorScheduleRequestRepository scheduleRequestRepository,
                                  DoctorRepository doctorRepository) {
        this.scheduleRequestRepository = scheduleRequestRepository;
        this.doctorRepository = doctorRepository;
    }

    @Transactional
    public DoctorScheduleRequestDTO submitRequest(String doctorEmail, String requestedWorkingDays,
                                                   String requestedShiftBlock, String reason) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        DoctorScheduleRequest req = new DoctorScheduleRequest();
        req.setDoctor(doctor);
        req.setRequestedWorkingDays(requestedWorkingDays);
        req.setRequestedShiftBlock(requestedShiftBlock);
        req.setReason(reason);
        req.setStatus("PENDING");
        req = scheduleRequestRepository.save(req);
        return toDTO(req);
    }

    public List<DoctorScheduleRequestDTO> getRequestsForDoctor(String doctorEmail) {
        Doctor doctor = doctorRepository.findByUser_Email(doctorEmail)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));
        return scheduleRequestRepository.findByDoctor_IdOrderByCreatedAtDesc(doctor.getId())
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<DoctorScheduleRequestDTO> getAllRequests() {
        return scheduleRequestRepository.findAllByOrderByCreatedAtDesc()
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    public List<DoctorScheduleRequestDTO> getPendingRequests() {
        return scheduleRequestRepository.findByStatusOrderByCreatedAtDesc("PENDING")
                .stream().map(this::toDTO).collect(Collectors.toList());
    }

    @Transactional
    public DoctorScheduleRequestDTO approveRequest(Long requestId, String adminNotes) {
        DoctorScheduleRequest req = scheduleRequestRepository.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Schedule change request not found"));

        // Apply changes to doctor
        Doctor doctor = req.getDoctor();
        if (req.getRequestedWorkingDays() != null && !req.getRequestedWorkingDays().isBlank()) {
            doctor.setWorkingDays(req.getRequestedWorkingDays());
        }
        if (req.getRequestedShiftBlock() != null && !req.getRequestedShiftBlock().isBlank()) {
            doctor.setShiftBlock(req.getRequestedShiftBlock());
        }
        doctorRepository.save(doctor);

        req.setStatus("APPROVED");
        req.setAdminNotes(adminNotes);
        req.setReviewedAt(LocalDateTime.now());
        req = scheduleRequestRepository.save(req);
        return toDTO(req);
    }

    @Transactional
    public DoctorScheduleRequestDTO rejectRequest(Long requestId, String adminNotes) {
        DoctorScheduleRequest req = scheduleRequestRepository.findById(requestId)
                .orElseThrow(() -> new NotFoundException("Schedule change request not found"));
        req.setStatus("REJECTED");
        req.setAdminNotes(adminNotes);
        req.setReviewedAt(LocalDateTime.now());
        req = scheduleRequestRepository.save(req);
        return toDTO(req);
    }

    private DoctorScheduleRequestDTO toDTO(DoctorScheduleRequest req) {
        DoctorScheduleRequestDTO dto = new DoctorScheduleRequestDTO();
        dto.setId(req.getId());
        dto.setDoctorId(req.getDoctor().getId());
        dto.setDoctorName(req.getDoctor().getUser().getName());
        dto.setCurrentWorkingDays(req.getDoctor().getWorkingDays());
        dto.setCurrentShiftBlock(req.getDoctor().getShiftBlock());
        dto.setRequestedWorkingDays(req.getRequestedWorkingDays());
        dto.setRequestedShiftBlock(req.getRequestedShiftBlock());
        dto.setReason(req.getReason());
        dto.setStatus(req.getStatus());
        dto.setAdminNotes(req.getAdminNotes());
        dto.setCreatedAt(req.getCreatedAt());
        dto.setReviewedAt(req.getReviewedAt());
        return dto;
    }
}

