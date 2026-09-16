package com.hospital.backend.config;


import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.PatientRepository;
import com.hospital.backend.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createUsers(
            UserRepository userRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            PasswordEncoder passwordEncoder) {

        return args -> {

            if (userRepository.count() == 0) {

                User admin = new User();
                admin.setName("Admin");
                admin.setEmail("admin@gmail.com");
                admin.setPassword(
                        passwordEncoder.encode("1234")
                );
                admin.setRole(Role.ADMIN);

                User doctor = new User();
                doctor.setName("Dr. Rahul");
                doctor.setEmail("doctor@gmail.com");
                doctor.setPassword(
                        passwordEncoder.encode("1234")
                );
                doctor.setRole(Role.DOCTOR);

                User patient = new User();
                patient.setName("Patient One");
                patient.setEmail("patient@gmail.com");
                patient.setPassword(
                        passwordEncoder.encode("1234")
                );
                patient.setRole(Role.PATIENT);

                userRepository.save(admin);
                userRepository.save(doctor);
                userRepository.save(patient);

                System.out.println("Test users created!");
            }

            // Link a Doctor profile for the seeded doctor user (only if empty)
            if (doctorRepository.count() == 0) {
                userRepository.findByEmail("doctor@gmail.com").ifPresent(doctorUser -> {
                    Doctor doctor = new Doctor();
                    doctor.setUser(doctorUser);
                    doctor.setDepartment("Cardiologist");
                    doctor.setDegree("MD");
                    doctor.setYearsOfExperience(10);
                    doctorRepository.save(doctor);
                    System.out.println("Seed doctor profile created");
                });
            }

            // Link a Patient profile for the seeded patient user (only if empty)
            if (patientRepository.count() == 0) {
                userRepository.findByEmail("patient@gmail.com").ifPresent(patientUser -> {
                    Patient patient = new Patient();
                    patient.setUser(patientUser);
                    patient.setMedicalIssue("Chest pain and shortness of breath");
                    patient.setTreatmentStartDate(LocalDate.of(2026, 9, 1));
                    patientRepository.save(patient);
                    System.out.println("Seed patient profile created");
                });
            }
        };
    }
}
