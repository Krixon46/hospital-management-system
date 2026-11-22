package com.hospital.backend.repository;

import com.hospital.backend.entity.Bill;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BillRepository extends JpaRepository<Bill, Long> {
    Optional<Bill> findByAppointment_Id(Long appointmentId);
    Optional<Bill> findByReceiptNumber(String receiptNumber);
}

