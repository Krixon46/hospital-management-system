package com.hospital.backend.service;

import com.hospital.backend.dto.AppointmentRequest;
import com.hospital.backend.dto.AppointmentResponse;
import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.AppointmentStatus;
import com.hospital.backend.enums.AppointmentType;
import com.hospital.backend.enums.Role;
import com.hospital.backend.exception.BadRequestException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.dto.AppointmentUpdateRequest;
import com.hospital.backend.repository.AmbulanceRepository;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.PatientRepository;
import com.hospital.backend.repository.UserRepository;
import com.hospital.backend.dto.PatientTimelineResponse;
import com.hospital.backend.entity.Report;
import com.hospital.backend.repository.ReportRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final HospitalRepository hospitalRepository;
    private final PatientRepository patientRepository;
    private final ReportRepository reportRepository;
    private final AmbulanceRepository ambulanceRepository;
    private final PasswordEncoder passwordEncoder;
    private final Random random = new Random();

    public AppointmentService(AppointmentRepository appointmentRepository,
                              UserRepository userRepository,
                              DoctorRepository doctorRepository,
                              HospitalRepository hospitalRepository,
                              PatientRepository patientRepository,
                              ReportRepository reportRepository,
                              AmbulanceRepository ambulanceRepository,
                              PasswordEncoder passwordEncoder) {
        this.appointmentRepository = appointmentRepository;
        this.userRepository = userRepository;
        this.doctorRepository = doctorRepository;
        this.hospitalRepository = hospitalRepository;
        this.patientRepository = patientRepository;
        this.reportRepository = reportRepository;
        this.ambulanceRepository = ambulanceRepository;
        this.passwordEncoder = passwordEncoder;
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

    @Transactional
    public AppointmentResponse bookAppointmentByReceptionist(AppointmentRequest request) {
        User patient = null;
        if (request.getPatientEmail() != null && !request.getPatientEmail().isBlank()) {
            patient = userRepository.findByEmail(request.getPatientEmail().trim()).orElse(null);
        }
        if (patient == null && request.getPatientId() != null) {
            patient = patientRepository.findById(request.getPatientId())
                    .map(Patient::getUser)
                    .orElse(null);
            if (patient == null) {
                patient = userRepository.findById(request.getPatientId()).orElse(null);
            }
        }
        // If patient not found, check if receptionist provided new patient inline details
        if (patient == null && request.getNewPatientName() != null && !request.getNewPatientName().isBlank()
                && request.getNewPatientEmail() != null && !request.getNewPatientEmail().isBlank()) {
            String email = request.getNewPatientEmail().trim();
            patient = userRepository.findByEmail(email).orElse(null);
            if (patient == null) {
                User newUser = new User();
                newUser.setName(request.getNewPatientName().trim());
                newUser.setEmail(email);
                newUser.setPassword(passwordEncoder.encode(DoctorService.DEFAULT_PASSWORD));
                newUser.setRole(Role.PATIENT);
                newUser = userRepository.save(newUser);

                Patient p = new Patient();
                p.setUser(newUser);
                p.setAge(request.getNewPatientAge() != null ? request.getNewPatientAge() : 0);
                p.setGender(request.getNewPatientGender() != null && !request.getNewPatientGender().isBlank()
                        ? request.getNewPatientGender() : "Not Specified");
                p.setMedicalIssue("");
                p.setTreatmentStartDate(LocalDate.now());
                patientRepository.save(p);

                patient = newUser;
            }
        }
        if (patient == null) {
            throw new BadRequestException("Valid patient is required to book appointment");
        }

        Doctor doctor = doctorRepository.findById(request.getDoctorId())
                .orElseThrow(() -> new NotFoundException("Doctor not found"));

        Hospital hospital = null;
        if (request.getHospitalId() != null) {
            hospital = hospitalRepository.findById(request.getHospitalId()).orElse(null);
        }
        if (hospital == null && doctor.getHospital() != null) {
            hospital = doctor.getHospital();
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

    public List<AppointmentResponse> getAllAppointments() {
        return appointmentRepository.findAllByOrderByAppointmentDateDesc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public AppointmentResponse updateAppointmentByReceptionist(Long id, AppointmentUpdateRequest req) {
        Appointment appointment = appointmentRepository.findById(id)
                .orElseThrow(() -> new NotFoundException("Appointment not found with ID: " + id));

        if (req.getDoctorId() != null) {
            Doctor doctor = doctorRepository.findById(req.getDoctorId())
                    .orElseThrow(() -> new NotFoundException("Doctor not found with ID: " + req.getDoctorId()));
            appointment.setDoctor(doctor);
            if (doctor.getHospital() != null) {
                appointment.setHospital(doctor.getHospital());
            }
        }

        if (req.getHospitalId() != null) {
            hospitalRepository.findById(req.getHospitalId()).ifPresent(appointment::setHospital);
        }

        // Handle receptionist assignment of patient Gmail and Name
        if (req.getPatientEmail() != null && !req.getPatientEmail().isBlank()) {
            String newEmail = req.getPatientEmail().trim();
            User currentPatientUser = appointment.getPatient();
            Optional<User> existingUserOpt = userRepository.findByEmail(newEmail);
            if (existingUserOpt.isPresent() && !existingUserOpt.get().getId().equals(currentPatientUser.getId())) {
                appointment.setPatient(existingUserOpt.get());
            } else if (currentPatientUser != null) {
                currentPatientUser.setEmail(newEmail);
                if (req.getPatientName() != null && !req.getPatientName().isBlank()) {
                    currentPatientUser.setName(req.getPatientName().trim());
                }
                userRepository.save(currentPatientUser);
                patientRepository.findByUser_Id(currentPatientUser.getId()).ifPresent(p -> {
                    p.setIsEmergency(false);
                    patientRepository.save(p);
                });
            }
        } else if (req.getPatientName() != null && !req.getPatientName().isBlank()) {
            User currentPatientUser = appointment.getPatient();
            if (currentPatientUser != null) {
                currentPatientUser.setName(req.getPatientName().trim());
                userRepository.save(currentPatientUser);
            }
        }

        if (req.getAmbulanceNumber() != null) {
            String oldAmbNum = appointment.getAmbulanceNumber();
            String newAmbNum = req.getAmbulanceNumber().trim();

            if (newAmbNum.equalsIgnoreCase("NONE") || newAmbNum.isBlank()) {
                if (oldAmbNum != null && !oldAmbNum.isBlank()) {
                    ambulanceRepository.findByVehicleNumber(oldAmbNum).ifPresent(amb -> {
                        amb.setStatus("AVAILABLE");
                        ambulanceRepository.save(amb);
                    });
                }
                appointment.setAmbulanceNumber(null);
            } else if (!newAmbNum.equalsIgnoreCase(oldAmbNum)) {
                if (oldAmbNum != null && !oldAmbNum.isBlank()) {
                    ambulanceRepository.findByVehicleNumber(oldAmbNum).ifPresent(amb -> {
                        amb.setStatus("AVAILABLE");
                        ambulanceRepository.save(amb);
                    });
                }
                ambulanceRepository.findByVehicleNumber(newAmbNum).ifPresent(amb -> {
                    amb.setStatus("DISPATCHED");
                    ambulanceRepository.save(amb);
                });
                appointment.setAmbulanceNumber(newAmbNum);
            }
        }

        if (req.getStatus() != null && !req.getStatus().isBlank()) {
            try {
                AppointmentStatus newStatus = AppointmentStatus.valueOf(req.getStatus().toUpperCase());
                appointment.setStatus(newStatus);
                if (newStatus == AppointmentStatus.COMPLETED || newStatus == AppointmentStatus.CANCELLED) {
                    String ambNum = appointment.getAmbulanceNumber();
                    if (ambNum != null && !ambNum.isBlank()) {
                        ambulanceRepository.findByVehicleNumber(ambNum).ifPresent(amb -> {
                            amb.setStatus("AVAILABLE");
                            ambulanceRepository.save(amb);
                        });
                    }
                }
            } catch (IllegalArgumentException ignored) {}
        }

        if (req.getAppointmentDate() != null) {
            appointment.setAppointmentDate(req.getAppointmentDate());
        }

        if (req.getAppointmentTime() != null) {
            appointment.setAppointmentTime(req.getAppointmentTime());
        }

        if (req.getNotes() != null) {
            appointment.setNotes(req.getNotes());
        }

        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    public AppointmentResponse updateStatusByReceptionist(Long appointmentId, String status) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found"));

        try {
            appointment.setStatus(AppointmentStatus.valueOf(status.toUpperCase()));
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status: " + status);
        }

        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    public PatientTimelineResponse getPatientTimeline(Long patientId) {
        Patient patient = patientRepository.findById(patientId)
                .orElseGet(() -> patientRepository.findByUser_Id(patientId)
                        .orElseThrow(() -> new NotFoundException("Patient not found with id: " + patientId)));

        User user = patient.getUser();
        List<Appointment> appointments = appointmentRepository
                .findByPatient_IdOrderByAppointmentDateDesc(user.getId());

        List<PatientTimelineResponse.TimelineEntry> entries = appointments.stream().map(appt -> {
            Optional<Report> reportOpt = reportRepository.findByAppointment_Id(appt.getId());
            String hospitalName = appt.getHospital() != null
                    ? appt.getHospital().getName()
                    : (appt.getDoctor().getHospital() != null ? appt.getDoctor().getHospital().getName() : "General Hospital");
            return new PatientTimelineResponse.TimelineEntry(
                    appt.getId(),
                    appt.getBookingId(),
                    appt.getAppointmentDate(),
                    appt.getAppointmentTime(),
                    appt.getDoctor().getUser().getName(),
                    appt.getDoctor().getDepartment(),
                    hospitalName,
                    appt.getStatus().name(),
                    appt.getType().name(),
                    reportOpt.isPresent(),
                    reportOpt.map(Report::getId).orElse(null),
                    appt.getNotes()
            );
        }).toList();

        PatientTimelineResponse timelineResponse = new PatientTimelineResponse(
                patient.getId(),
                user.getName(),
                user.getEmail(),
                patient.getAge(),
                patient.getGender(),
                patient.getTreatmentStartDate(),
                entries
        );
        timelineResponse.setPatientSerialId(patient.getPatientSerialId());
        return timelineResponse;
    }

    public long countAppointments() {
        return appointmentRepository.count();
    }

    @Transactional
    public AppointmentResponse checkInAppointment(Long appointmentId, String patientEmail) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found"));

        // Verify the appointment belongs to this patient
        if (!appointment.getPatient().getEmail().equalsIgnoreCase(patientEmail)) {
            throw new BadRequestException("This appointment does not belong to you.");
        }

        if (Boolean.TRUE.equals(appointment.getCheckedIn())) {
            return toResponse(appointment); // Already checked in
        }

        // Assign next queue position
        Integer maxPos = appointmentRepository.findMaxQueuePositionByDoctorAndDate(
                appointment.getDoctor().getId(), appointment.getAppointmentDate());
        appointment.setQueuePosition((maxPos != null ? maxPos : 0) + 1);
        appointment.setCheckedIn(true);
        appointment.setCheckInTime(java.time.LocalDateTime.now());
        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    @Transactional
    public AppointmentResponse moveToEndOfQueue(Long appointmentId) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found"));

        if (!Boolean.TRUE.equals(appointment.getCheckedIn())) {
            throw new BadRequestException("Patient has not checked in yet.");
        }

        Integer maxPos = appointmentRepository.findMaxQueuePositionByDoctorAndDate(
                appointment.getDoctor().getId(), appointment.getAppointmentDate());
        appointment.setQueuePosition((maxPos != null ? maxPos : 0) + 1);
        appointment = appointmentRepository.save(appointment);
        return toResponse(appointment);
    }

    public List<AppointmentResponse> getCheckedInQueue(Long doctorId, java.time.LocalDate date) {
        return appointmentRepository.findCheckedInQueueByDoctorAndDate(doctorId, date)
                .stream().map(this::toResponse).toList();
    }

    private AppointmentResponse toResponse(Appointment appointment) {
        AppointmentResponse resp = new AppointmentResponse(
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
        patientRepository.findByUser_Id(appointment.getPatient().getId())
                .ifPresent(p -> {
                    resp.setPatientId(p.getId());
                    resp.setPatientSerialId(p.getPatientSerialId());
                });
        resp.setAmbulanceNumber(appointment.getAmbulanceNumber());
        resp.setQueuePosition(appointment.getQueuePosition());
        resp.setCheckedIn(appointment.getCheckedIn());
        resp.setCheckInTime(appointment.getCheckInTime());
        return resp;
    }
}
