package com.hospital.backend.repository;
import com.hospital.backend.entity.Doctor;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface DoctorRepository extends JpaRepository<Doctor, Long> {

    Optional<Doctor> findByUser_Email(String email);

    boolean existsByUser_Email(String email);

    List<Doctor> findByUser_NameContainingIgnoreCaseOrDepartmentContainingIgnoreCase(
            String name, String department);

    List<Doctor> findByDepartmentIn(List<String> departments);
}