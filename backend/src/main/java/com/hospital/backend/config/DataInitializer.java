package com.hospital.backend.config;


import com.hospital.backend.entity.Doctor;
import com.hospital.backend.entity.Hospital;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.entity.ServiceCategory;
import com.hospital.backend.entity.User;
import com.hospital.backend.enums.Role;
import com.hospital.backend.repository.DoctorRepository;
import com.hospital.backend.repository.HospitalRepository;
import com.hospital.backend.repository.PatientRepository;
import com.hospital.backend.repository.ServiceCategoryRepository;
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
            HospitalRepository hospitalRepository,
            ServiceCategoryRepository serviceCategoryRepository,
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

            // Seed hospitals (only if empty)
            if (hospitalRepository.count() == 0) {
                Hospital h1 = new Hospital();
                h1.setName("Total Care Central Hospital");
                h1.setAddress("12 Park Street");
                h1.setCity("Kolkata");
                h1.setPhone("+91 33 2200 1100");
                h1.setDepartments("Cardiologist,Neurologist,General Physician,Emergency Medicine");
                h1.setServicesOffered("Emergency,ICU,Pharmacy,Lab Tests,X-Ray");
                h1.setIs24Hours(true);
                hospitalRepository.save(h1);

                Hospital h2 = new Hospital();
                h2.setName("Total Care Women's Hospital");
                h2.setAddress("45 Salt Lake Sector V");
                h2.setCity("Kolkata");
                h2.setPhone("+91 33 2200 2200");
                h2.setDepartments("Gynecologist,Pediatrician,General Physician");
                h2.setServicesOffered("Maternity,Neonatal Care,Women's Health,Preventive Screening");
                h2.setIs24Hours(true);
                hospitalRepository.save(h2);

                Hospital h3 = new Hospital();
                h3.setName("Total Care Children's Center");
                h3.setAddress("78 New Town Action Area I");
                h3.setCity("Kolkata");
                h3.setPhone("+91 33 2200 3300");
                h3.setDepartments("Pediatrician,General Physician");
                h3.setServicesOffered("Pediatrics,Vaccination,Growth Monitoring,Child Nutrition");
                h3.setIs24Hours(false);
                hospitalRepository.save(h3);

                System.out.println("Seed hospitals created");
            }

            // Seed service categories (only if empty)
            if (serviceCategoryRepository.count() == 0) {
                ServiceCategory sc1 = new ServiceCategory();
                sc1.setName("Preventive Health");
                sc1.setSlug("preventive-health");
                sc1.setDescription("Understand what your body needs before it asks loudly.");
                sc1.setIconName("shield");
                sc1.setRelatedDepartments("General Physician,Preventive Medicine");
                serviceCategoryRepository.save(sc1);

                ServiceCategory sc2 = new ServiceCategory();
                sc2.setName("Women's Health");
                sc2.setSlug("womens-health");
                sc2.setDescription("Thoughtful support through every stage and season.");
                sc2.setIconName("heart");
                sc2.setRelatedDepartments("Gynecologist");
                serviceCategoryRepository.save(sc2);

                ServiceCategory sc3 = new ServiceCategory();
                sc3.setName("Children's Care");
                sc3.setSlug("childrens-care");
                sc3.setDescription("Gentle, expert care for the people you hold closest.");
                sc3.setIconName("life");
                sc3.setRelatedDepartments("Pediatrician");
                serviceCategoryRepository.save(sc3);

                ServiceCategory sc4 = new ServiceCategory();
                sc4.setName("Urgent Guidance");
                sc4.setSlug("urgent-guidance");
                sc4.setDescription("Know who to call when waiting is not an option.");
                sc4.setIconName("phone");
                sc4.setRelatedDepartments("Emergency Medicine");
                serviceCategoryRepository.save(sc4);

                System.out.println("Seed service categories created");
            }
        };
    }
}
