package com.hospital.backend.service;

import com.hospital.backend.dto.EmergencyRequestDTO;
import com.hospital.backend.dto.EmergencyResponseDTO;
import com.hospital.backend.entity.*;
import com.hospital.backend.enums.AppointmentStatus;
import com.hospital.backend.enums.AppointmentType;
import com.hospital.backend.enums.Role;
import com.hospital.backend.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;

@Service
public class EmergencyService {

    private final EmergencyRequestRepository emergencyRequestRepository;
    private final AmbulanceRepository ambulanceRepository;
    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final AppointmentRepository appointmentRepository;
    private final DoctorRepository doctorRepository;
    private final HospitalRepository hospitalRepository;
    private final PasswordEncoder passwordEncoder;
    private final Random random = new Random();

    public EmergencyService(EmergencyRequestRepository emergencyRequestRepository,
                            AmbulanceRepository ambulanceRepository,
                            UserRepository userRepository,
                            PatientRepository patientRepository,
                            AppointmentRepository appointmentRepository,
                            DoctorRepository doctorRepository,
                            HospitalRepository hospitalRepository,
                            PasswordEncoder passwordEncoder) {
        this.emergencyRequestRepository = emergencyRequestRepository;
        this.ambulanceRepository = ambulanceRepository;
        this.userRepository = userRepository;
        this.patientRepository = patientRepository;
        this.appointmentRepository = appointmentRepository;
        this.doctorRepository = doctorRepository;
        this.hospitalRepository = hospitalRepository;
        this.passwordEncoder = passwordEncoder;
    }

    private synchronized void ensureAmbulanceFleet() {
        if (ambulanceRepository.count() == 0) {
            Hospital primary = hospitalRepository.findAll().stream().findFirst().orElse(null);
            Ambulance a1 = new Ambulance();
            a1.setVehicleNumber("AMB-01");
            a1.setStatus("AVAILABLE");
            a1.setHospital(primary);
            ambulanceRepository.save(a1);

            Ambulance a2 = new Ambulance();
            a2.setVehicleNumber("AMB-02");
            a2.setStatus("AVAILABLE");
            a2.setHospital(primary);
            ambulanceRepository.save(a2);

            Ambulance a3 = new Ambulance();
            a3.setVehicleNumber("AMB-03");
            a3.setStatus("AVAILABLE");
            a3.setHospital(primary);
            ambulanceRepository.save(a3);
        }
    }

    @Transactional
    public EmergencyResponseDTO dispatchAmbulance(EmergencyRequestDTO dto) {
        ensureAmbulanceFleet();

        // 1. Save Emergency Request record (Ambulance is NOT dispatched yet; receptionist assigns specific ambulance)
        EmergencyRequest request = new EmergencyRequest();
        request.setName(dto.getName());
        request.setPhone(dto.getPhone());
        request.setLatitude(dto.getLatitude());
        request.setLongitude(dto.getLongitude());
        request.setAddress(dto.getAddress());
        request.setAmbulanceNumber(null);
        request.setStatus("AWAITING_RECEPTIONIST_DISPATCH");
        request = emergencyRequestRepository.save(request);

        // 2. Register emergency caller as a Patient (irrespective of whether Gmail exists yet)
        String emergencyEmail = "emergency_" + request.getId() + "@pending-gmail.local";
        User emergencyUser = userRepository.findByEmail(emergencyEmail).orElse(null);
        if (emergencyUser == null) {
            emergencyUser = new User();
            emergencyUser.setName(dto.getName() != null && !dto.getName().isBlank() ? dto.getName().trim() : "Emergency Caller");
            emergencyUser.setEmail(emergencyEmail);
            emergencyUser.setPassword(passwordEncoder.encode(DoctorService.DEFAULT_PASSWORD));
            emergencyUser.setRole(Role.PATIENT);
            emergencyUser = userRepository.save(emergencyUser);

            Patient emergencyPatient = new Patient();
            emergencyPatient.setUser(emergencyUser);
            long nextSerial = patientRepository.count() + 1;
            emergencyPatient.setPatientSerialId("PT-" + String.format("%04d", nextSerial));
            emergencyPatient.setMedicalIssue("Emergency Caller: " +
                    (dto.getAddress() != null && !dto.getAddress().isBlank() ? "Location: " + dto.getAddress() : "Coordinates provided") +
                    ". Phone: " + dto.getPhone() + ". Awaiting receptionist triage, Gmail assignment, and specific ambulance dispatch.");
            emergencyPatient.setTreatmentStartDate(LocalDate.now());
            emergencyPatient.setAge(0);
            emergencyPatient.setGender("Not Specified");
            emergencyPatient.setIsEmergency(true);
            patientRepository.save(emergencyPatient);
        }

        // 3. Create formal Emergency Appointment so receptionist receives it in their Appointments Registry
        Doctor assignedDoctor = doctorRepository.findAll().stream()
                .filter(d -> d.getDepartment() != null && d.getDepartment().toLowerCase().contains("emergency"))
                .findFirst()
                .orElseGet(() -> doctorRepository.findAll().stream().findFirst().orElse(null));

        Hospital assignedHospital = null;
        if (assignedDoctor != null) {
            assignedHospital = assignedDoctor.getHospital();
        }
        if (assignedHospital == null) {
            assignedHospital = hospitalRepository.findAll().stream().findFirst().orElse(null);
        }

        if (assignedDoctor != null) {
            String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            String randomPart = String.format("%04d", random.nextInt(10000));
            String bookingId = "EMG-" + datePart + "-" + randomPart;

            Appointment emergencyAppointment = new Appointment();
            emergencyAppointment.setBookingId(bookingId);
            emergencyAppointment.setPatient(emergencyUser);
            emergencyAppointment.setDoctor(assignedDoctor);
            emergencyAppointment.setHospital(assignedHospital);
            emergencyAppointment.setAppointmentDate(LocalDate.now());
            emergencyAppointment.setAppointmentTime(LocalTime.now());
            emergencyAppointment.setType(AppointmentType.EMERGENCY);
            emergencyAppointment.setStatus(AppointmentStatus.CONFIRMED);
            emergencyAppointment.setAmbulanceNumber(null); // Assigned by receptionist
            emergencyAppointment.setNotes("🚨 EMERGENCY REQUEST: Caller " + dto.getName() + " (Phone: " + dto.getPhone() + ") at " +
                    (dto.getAddress() != null && !dto.getAddress().isBlank() ? dto.getAddress() : "Location coordinates provided") +
                    ". Action Required: Assign patient Gmail and dispatch specific ambulance unit.");

            appointmentRepository.save(emergencyAppointment);
        }

        return new EmergencyResponseDTO(
                "Emergency request received and immediately sent to Hospital Reception! Our receptionist is assigning an ambulance and medical team to your location.",
                "Coordinating Dispatch",
                request.getId(),
                null
        );
    }
}
