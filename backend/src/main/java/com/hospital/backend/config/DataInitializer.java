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
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDate;
import java.util.List;

import com.hospital.backend.entity.InventoryManager;
import com.hospital.backend.entity.Medicine;
import com.hospital.backend.entity.Receptionist;
import com.hospital.backend.entity.Ambulance;
import com.hospital.backend.repository.InventoryManagerRepository;
import com.hospital.backend.repository.MedicineRepository;
import com.hospital.backend.repository.ReceptionistRepository;
import com.hospital.backend.repository.AmbulanceRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner createUsers(
            UserRepository userRepository,
            DoctorRepository doctorRepository,
            PatientRepository patientRepository,
            HospitalRepository hospitalRepository,
            ServiceCategoryRepository serviceCategoryRepository,
            InventoryManagerRepository inventoryManagerRepository,
            MedicineRepository medicineRepository,
            ReceptionistRepository receptionistRepository,
            AmbulanceRepository ambulanceRepository,
            PasswordEncoder passwordEncoder,
            JdbcTemplate jdbcTemplate) {

        return args -> {
            // Drop legacy check constraint if present so RECEPTIONIST role can be stored
            try {
                jdbcTemplate.execute("ALTER TABLE users DROP CONSTRAINT IF EXISTS users_role_check");
            } catch (Exception e) {
                System.out.println("Note: users_role_check drop ignored: " + e.getMessage());
            }

            // 1. Seed hospitals first so doctors and appointments can reference them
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

            List<Hospital> allHospitals = hospitalRepository.findAll();
            Hospital hCentral = allHospitals.isEmpty() ? null : allHospitals.get(0);
            Hospital hWomens = allHospitals.size() > 1 ? allHospitals.get(1) : hCentral;
            Hospital hChildren = allHospitals.size() > 2 ? allHospitals.get(2) : hCentral;

            // 2. Base test users
            if (userRepository.count() == 0) {
                User admin = new User();
                admin.setName("Admin");
                admin.setEmail("admin@gmail.com");
                admin.setPassword(passwordEncoder.encode("1234"));
                admin.setRole(Role.ADMIN);

                User doctor = new User();
                doctor.setName("Dr. Rahul");
                doctor.setEmail("doctor@gmail.com");
                doctor.setPassword(passwordEncoder.encode("1234"));
                doctor.setRole(Role.DOCTOR);

                User patient = new User();
                patient.setName("Patient One");
                patient.setEmail("patient@gmail.com");
                patient.setPassword(passwordEncoder.encode("1234"));
                patient.setRole(Role.PATIENT);

                User receptionist = new User();
                receptionist.setName("Front Desk Receptionist");
                receptionist.setEmail("receptionist@gmail.com");
                receptionist.setPassword(passwordEncoder.encode("1234"));
                receptionist.setRole(Role.RECEPTIONIST);

                userRepository.save(admin);
                userRepository.save(doctor);
                userRepository.save(patient);
                userRepository.save(receptionist);

                System.out.println("Test users created!");
            }

            // Ensure receptionist exists even if users already exist
            User receptionistUser = userRepository.findByEmail("receptionist@gmail.com").orElse(null);
            if (receptionistUser == null) {
                User rec = new User();
                rec.setName("Pooja Roy");
                rec.setEmail("receptionist@gmail.com");
                rec.setPassword(passwordEncoder.encode("1234"));
                rec.setRole(Role.RECEPTIONIST);
                receptionistUser = userRepository.save(rec);
                System.out.println("Receptionist user created");
            }
            if (receptionistRepository.findByUser_Email("receptionist@gmail.com").isEmpty()) {
                Receptionist recProfile = new Receptionist();
                recProfile.setUser(receptionistUser);
                recProfile.setAge(29);
                recProfile.setPhoneNumber("+91 98301 55667");
                recProfile.setJoiningDate(LocalDate.of(2023, 5, 10));
                recProfile.setCampus(hCentral);
                receptionistRepository.save(recProfile);
                System.out.println("Receptionist profile linked");
            }

            // 3. Link Doctor profiles
            if (doctorRepository.count() == 0) {
                userRepository.findByEmail("doctor@gmail.com").ifPresent(doctorUser -> {
                    Doctor doctor = new Doctor();
                    doctor.setUser(doctorUser);
                    doctor.setDepartment("Cardiologist");
                    doctor.setDegree("MD");
                    doctor.setYearsOfExperience(10);
                    doctor.setHospital(hCentral);
                    doctor.setWorkingDays("MON,TUE,WED,THU,FRI,SAT");
                    doctor.setShiftBlock("MORNING");
                    doctorRepository.save(doctor);
                    System.out.println("Seed doctor profile created");
                });

                // Additional sample doctors across departments & hospital campuses
                createSampleDoctor(userRepository, doctorRepository, passwordEncoder,
                        "Dr. Priya Sharma", "priya.sharma@hospital.com", "Neurologist", "MD, DM", 8, hCentral);
                createSampleDoctor(userRepository, doctorRepository, passwordEncoder,
                        "Dr. Ananya Sen", "ananya.sen@hospital.com", "Gynecologist", "MS, DNB", 12, hWomens);
                createSampleDoctor(userRepository, doctorRepository, passwordEncoder,
                        "Dr. Arnab Mukherjee", "arnab.m@hospital.com", "Pediatrician", "MD, DCH", 7, hChildren);
                createSampleDoctor(userRepository, doctorRepository, passwordEncoder,
                        "Dr. Vikram Roy", "vikram.roy@hospital.com", "General Physician", "MBBS, MD", 15, hCentral);
            } else {
                // If existing doctor doesn't have a hospital assigned or working days, assign defaults
                doctorRepository.findAll().forEach(d -> {
                    boolean changed = false;
                    if (d.getHospital() == null && hCentral != null) {
                        d.setHospital(hCentral);
                        changed = true;
                    }
                    if (d.getWorkingDays() == null) {
                        d.setWorkingDays("MON,TUE,WED,THU,FRI,SAT");
                        changed = true;
                    }
                    if (d.getShiftBlock() == null) {
                        d.setShiftBlock("MORNING");
                        changed = true;
                    }
                    if (changed) {
                        doctorRepository.save(d);
                    }
                });
            }

            // 4. Link Patient profile
            if (patientRepository.count() == 0) {
                userRepository.findByEmail("patient@gmail.com").ifPresent(patientUser -> {
                    Patient patient = new Patient();
                    patient.setUser(patientUser);
                    patient.setPatientSerialId("PT-0001");
                    patient.setMedicalIssue("Chest pain and shortness of breath");
                    patient.setTreatmentStartDate(LocalDate.of(2026, 9, 1));
                    patient.setAge(34);
                    patient.setGender("Male");
                    patientRepository.save(patient);
                    System.out.println("Seed patient profile created");
                });
            } else {
                List<Patient> allPatients = patientRepository.findAll();
                for (int i = 0; i < allPatients.size(); i++) {
                    Patient p = allPatients.get(i);
                    boolean changed = false;
                    if (p.getPatientSerialId() == null) {
                        p.setPatientSerialId("PT-" + String.format("%04d", i + 1));
                        changed = true;
                    }
                    if (p.getAge() == null) {
                        p.setAge(34);
                        p.setGender("Male");
                        changed = true;
                    }
                    if (changed) {
                        patientRepository.save(p);
                    }
                }
            }

            // 5. Seed Inventory Manager
            if (userRepository.findByEmail("inventory@gmail.com").isEmpty()) {
                User invUser = new User();
                invUser.setName("Rajesh Sharma");
                invUser.setEmail("inventory@gmail.com");
                invUser.setPassword(passwordEncoder.encode("1234"));
                invUser.setRole(Role.INVENTORY_MANAGER);
                invUser = userRepository.save(invUser);

                InventoryManager manager = new InventoryManager();
                manager.setUser(invUser);
                manager.setAge(38);
                manager.setPhoneNumber("+91 98765 43210");
                manager.setJoiningDate(LocalDate.of(2023, 3, 15));
                manager.setCampus(hCentral);
                inventoryManagerRepository.save(manager);
                System.out.println("Seed inventory manager created");
            }

            // 6. Seed sample medicines
            if (medicineRepository.count() == 0) {
                createSampleMedicine(medicineRepository, "Paracetamol 500mg", "Analgesic & Antipyretic", "Tablets", 450, "IN_STOCK", LocalDate.of(2026, 12, 31), hCentral);
                createSampleMedicine(medicineRepository, "Amoxicillin 500mg", "Broad-spectrum Antibiotic", "Capsules", 120, "IN_STOCK", LocalDate.of(2026, 10, 15), hCentral);
                createSampleMedicine(medicineRepository, "Cetirizine 10mg", "Antihistamine / Anti-allergy", "Tablets", 35, "LOW_STOCK", LocalDate.of(2026, 8, 20), hCentral);
                createSampleMedicine(medicineRepository, "Metformin 500mg", "Oral Anti-diabetic", "Tablets", 0, "OUT_OF_STOCK", LocalDate.of(2025, 11, 30), hCentral);
                createSampleMedicine(medicineRepository, "Pantoprazole 40mg", "Proton Pump Inhibitor / Antacid", "Tablets", 300, "IN_STOCK", LocalDate.of(2027, 2, 28), hCentral);
                createSampleMedicine(medicineRepository, "Azithromycin 250mg", "Macrolide Antibiotic", "Tablets", 18, "LOW_STOCK", LocalDate.of(2026, 6, 30), hCentral);
                createSampleMedicine(medicineRepository, "Ibuprofen 400mg", "Non-steroidal Anti-inflammatory", "Tablets", 260, "IN_STOCK", LocalDate.of(2027, 4, 15), hCentral);
                System.out.println("Seed medicines created");
            }

            // 7. Seed service categories (only if empty)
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

            // Seed Ambulances if none exist
            if (ambulanceRepository.count() == 0) {
                Hospital primaryHosp = hospitalRepository.findAll().stream().findFirst().orElse(null);

                Ambulance a1 = new Ambulance();
                a1.setVehicleNumber("AMB-WB-01");
                a1.setStatus("AVAILABLE");
                a1.setHospital(primaryHosp);
                ambulanceRepository.save(a1);

                Ambulance a2 = new Ambulance();
                a2.setVehicleNumber("AMB-WB-02");
                a2.setStatus("AVAILABLE");
                a2.setHospital(primaryHosp);
                ambulanceRepository.save(a2);

                Ambulance a3 = new Ambulance();
                a3.setVehicleNumber("AMB-WB-03");
                a3.setStatus("AVAILABLE");
                a3.setHospital(primaryHosp);
                ambulanceRepository.save(a3);

                System.out.println("Seed ambulances created (3 units available)");
            }
        };
    }

    private void createSampleDoctor(UserRepository userRepository,
                                    DoctorRepository doctorRepository,
                                    PasswordEncoder passwordEncoder,
                                    String name, String email, String dept,
                                    String degree, int exp, Hospital hospital) {
        if (userRepository.findByEmail(email).isEmpty()) {
            User u = new User();
            u.setName(name);
            u.setEmail(email);
            u.setPassword(passwordEncoder.encode("1234"));
            u.setRole(Role.DOCTOR);
            u = userRepository.save(u);

            Doctor d = new Doctor();
            d.setUser(u);
            d.setDepartment(dept);
            d.setDegree(degree);
            d.setYearsOfExperience(exp);
            d.setHospital(hospital);
            d.setWorkingDays("MON,TUE,WED,THU,FRI,SAT");
            d.setShiftBlock("MORNING");
            doctorRepository.save(d);
        }
    }

    private void createSampleMedicine(MedicineRepository repo, String name, String desc, String cat,
                                      int qty, String status, LocalDate expiry, Hospital hospital) {
        Medicine m = new Medicine();
        m.setName(name);
        m.setDescription(desc);
        m.setCategory(cat);
        m.setQuantity(qty);
        m.setStockStatus(status);
        m.setExpiryDate(expiry);
        m.setHospital(hospital);
        repo.save(m);
    }
}
