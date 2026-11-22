package com.hospital.backend.service;

import com.hospital.backend.dto.AvailableSlotsResponse;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.DoctorRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SlotService {

    private final DoctorRepository doctorRepository;
    private final AppointmentRepository appointmentRepository;

    public SlotService(DoctorRepository doctorRepository, AppointmentRepository appointmentRepository) {
        this.doctorRepository = doctorRepository;
        this.appointmentRepository = appointmentRepository;
    }

    public AvailableSlotsResponse getAvailableSlots(Long doctorId, LocalDate date) {
        Doctor doctor = doctorRepository.findById(doctorId)
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        String shiftBlock = doctor.getShiftBlock() != null ? doctor.getShiftBlock() : "MORNING";

        // Generate all slots for this shift
        List<LocalTime> allSlots = generateSlots(shiftBlock);

        // Get already booked times for this doctor on this date
        List<LocalTime> bookedTimes = appointmentRepository.findBookedTimesByDoctorAndDate(doctorId, date);
        // Normalize to HH:mm for comparison
        Set<String> bookedSet = bookedTimes.stream()
                .filter(t -> t != null)
                .map(t -> String.format("%02d:%02d", t.getHour(), t.getMinute()))
                .collect(Collectors.toSet());

        // Build slot availability list
        List<AvailableSlotsResponse.SlotInfo> slotInfos = new ArrayList<>();
        for (LocalTime slot : allSlots) {
            String timeStr = String.format("%02d:%02d", slot.getHour(), slot.getMinute());
            boolean available = !bookedSet.contains(timeStr);
            slotInfos.add(new AvailableSlotsResponse.SlotInfo(timeStr, available));
        }

        AvailableSlotsResponse response = new AvailableSlotsResponse();
        response.setDoctorId(doctorId);
        response.setDoctorName(doctor.getUser().getName());
        response.setShiftBlock(shiftBlock);
        response.setShiftLabel("MORNING".equals(shiftBlock)
                ? "Morning: 10:00 AM - 2:00 PM"
                : "Evening: 5:00 PM - 8:00 PM");
        response.setSlots(slotInfos);
        return response;
    }

    /**
     * Generate 15-minute slots for a shift block.
     * Morning: 10:00 AM to 2:00 PM (10:00 - 13:45), 16 slots
     * Evening: 5:00 PM to 8:00 PM (17:00 - 19:45), 12 slots
     */
    private List<LocalTime> generateSlots(String shiftBlock) {
        List<LocalTime> slots = new ArrayList<>();
        LocalTime start;
        LocalTime end;

        if ("EVENING".equals(shiftBlock)) {
            start = LocalTime.of(17, 0);
            end = LocalTime.of(20, 0);
        } else {
            // Default MORNING
            start = LocalTime.of(10, 0);
            end = LocalTime.of(14, 0);
        }

        LocalTime current = start;
        while (current.isBefore(end)) {
            slots.add(current);
            current = current.plusMinutes(15);
        }
        return slots;
    }
}

