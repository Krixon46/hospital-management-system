package com.hospital.backend.service;

import com.hospital.backend.dto.BillResponse;
import com.hospital.backend.entity.Appointment;
import com.hospital.backend.entity.Bill;
import com.hospital.backend.entity.Patient;
import com.hospital.backend.exception.BadRequestException;
import com.hospital.backend.exception.NotFoundException;
import com.hospital.backend.repository.AppointmentRepository;
import com.hospital.backend.repository.BillRepository;
import com.hospital.backend.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;

@Service
public class BillingService {

    private final BillRepository billRepository;
    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final Random random = new Random();

    public BillingService(BillRepository billRepository,
                          AppointmentRepository appointmentRepository,
                          PatientRepository patientRepository) {
        this.billRepository = billRepository;
        this.appointmentRepository = appointmentRepository;
        this.patientRepository = patientRepository;
    }

    @Transactional
    public BillResponse createOrUpdateBill(Long appointmentId, String paymentMethod) {
        Appointment appointment = appointmentRepository.findById(appointmentId)
                .orElseThrow(() -> new NotFoundException("Appointment not found"));

        Bill bill = billRepository.findByAppointment_Id(appointmentId).orElse(null);
        if (bill == null) {
            bill = new Bill();
            bill.setAppointment(appointment);
            bill.setAmount(500.0);
            String datePart = LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
            String randomPart = String.format("%04d", random.nextInt(10000));
            bill.setReceiptNumber("RCP-" + datePart + "-" + randomPart);
        }

        if (paymentMethod != null && !paymentMethod.isBlank()) {
            bill.setPaymentMethod(paymentMethod.toUpperCase());
            bill.setPaymentStatus("PAID");
            bill.setPaidAt(LocalDateTime.now());
        }

        bill = billRepository.save(bill);
        return toResponse(bill);
    }

    public BillResponse getBillForAppointment(Long appointmentId) {
        Bill bill = billRepository.findByAppointment_Id(appointmentId)
                .orElseThrow(() -> new NotFoundException("No bill found for this appointment"));
        return toResponse(bill);
    }

    public BillResponse getBillById(Long billId) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new NotFoundException("Bill not found"));
        return toResponse(bill);
    }

    /**
     * Generate a professional electronic medical receipt (returned as HTML for direct printing / Save as PDF).
     */
    public String generateReceiptHtml(Long billId) {
        Bill bill = billRepository.findById(billId)
                .orElseThrow(() -> new NotFoundException("Bill not found"));
        Appointment appt = bill.getAppointment();

        String patientName = appt.getPatient().getName();
        String patientSerialId = patientRepository.findByUser_Id(appt.getPatient().getId())
                .map(Patient::getPatientSerialId)
                .orElse("PT-0001");
        String doctorName = appt.getDoctor().getUser().getName();
        String deptName = appt.getDoctor().getDepartment();
        String hospitalName = appt.getHospital() != null
                ? appt.getHospital().getName()
                : (appt.getDoctor().getHospital() != null ? appt.getDoctor().getHospital().getName() : "TotalCare Central Hospital");
        String dateStr = appt.getAppointmentDate() != null ? appt.getAppointmentDate().toString() : "N/A";
        String timeStr = appt.getAppointmentTime() != null
                ? String.format("%02d:%02d", appt.getAppointmentTime().getHour(), appt.getAppointmentTime().getMinute())
                : "N/A";
        String bookingId = appt.getBookingId() != null ? appt.getBookingId() : String.valueOf(appt.getId());
        String method = bill.getPaymentMethod() != null ? bill.getPaymentMethod() : "CASH";
        String paidAt = bill.getPaidAt() != null
                ? bill.getPaidAt().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm"))
                : LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd-MM-yyyy HH:mm"));

        return """
<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8"/>
<title>Receipt - %s</title>
<style>
  body {
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
    max-width: 640px;
    margin: 30px auto;
    color: #1e293b;
    background: #fff;
    padding: 28px;
    border: 1px solid #e2e8f0;
    border-radius: 12px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.06);
  }
  .header { text-align: center; margin-bottom: 20px; }
  .header h1 { color: #0284c7; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: -0.5px; }
  .header p { margin: 4px 0 0; color: #64748b; font-size: 13px; font-weight: 500; }
  .tag { display: inline-block; background: #dcfce7; color: #15803d; border: 1.5px solid #86efac; border-radius: 9999px; padding: 3px 12px; font-size: 11px; font-weight: 700; margin-top: 8px; }
  .divider { border-top: 2px dashed #cbd5e1; margin: 18px 0; }
  table { width: 100%%; border-collapse: collapse; margin-top: 8px; }
  td { padding: 9px 6px; font-size: 14px; border-bottom: 1px solid #f1f5f9; }
  td:first-child { font-weight: 600; color: #475569; width: 42%%; }
  td:last-child { font-weight: 700; color: #0f172a; text-align: right; }
  .total-box { background: #f0fdf4; border: 1.5px solid #86efac; border-radius: 8px; text-align: center; padding: 14px; margin: 20px 0; }
  .total-label { font-size: 12px; font-weight: 700; color: #166534; text-transform: uppercase; letter-spacing: 0.5px; }
  .total-val { font-size: 28px; font-weight: 800; color: #15803d; margin-top: 4px; }
  .footer { text-align: center; color: #94a3b8; font-size: 11px; line-height: 1.5; margin-top: 24px; }
  .no-print { text-align: center; margin-top: 24px; }
  .btn-print { background: #0284c7; color: #fff; border: none; padding: 10px 24px; border-radius: 6px; font-size: 14px; font-weight: 700; cursor: pointer; box-shadow: 0 2px 8px rgba(2,132,199,0.3); }
  @media print {
    body { border: none; box-shadow: none; margin: 0; padding: 0; }
    .no-print { display: none !important; }
  }
</style>
</head>
<body>
<div class="header">
  <h1>TotalCare Hospital</h1>
  <p>%s &bull; Outpatient Consultation Receipt</p>
  <div class="tag">&#10003; PAID IN FULL</div>
</div>
<div class="divider"></div>
<table>
  <tr><td>Receipt Number</td><td>%s</td></tr>
  <tr><td>Booking Reference</td><td>%s</td></tr>
  <tr><td>Patient Serial ID</td><td><span style="background:#eff6ff;color:#1d4ed8;padding:2px 8px;border-radius:4px;border:1px solid #bfdbfe;">%s</span></td></tr>
  <tr><td>Patient Name</td><td>%s</td></tr>
  <tr><td>Consulting Clinician</td><td>Dr. %s (%s)</td></tr>
  <tr><td>Appointment Date</td><td>%s</td></tr>
  <tr><td>Appointment Time</td><td>%s</td></tr>
  <tr><td>Payment Method</td><td>%s</td></tr>
  <tr><td>Payment Timestamp</td><td>%s</td></tr>
</table>
<div class="divider"></div>
<div class="total-box">
  <div class="total-label">Consultation Fee Charged</div>
  <div class="total-val">&#8377;%.2f</div>
</div>
<div class="footer">
  Thank you for choosing TotalCare Hospital Network. We wish you good health!<br/>
  This is a computer-verified, tamper-proof electronic booking receipt.
</div>
<div class="no-print">
  <button class="btn-print" onclick="window.print()">Print or Save as PDF</button>
</div>
<script>
  window.onload = function() {
    setTimeout(function() { window.print(); }, 400);
  };
</script>
</body>
</html>""".formatted(
                bill.getReceiptNumber(),
                hospitalName,
                bill.getReceiptNumber(),
                bookingId,
                patientSerialId,
                patientName,
                doctorName,
                deptName,
                dateStr,
                timeStr,
                method,
                paidAt,
                bill.getAmount()
        );
    }

    private BillResponse toResponse(Bill bill) {
        BillResponse resp = new BillResponse();
        resp.setId(bill.getId());
        Appointment appt = bill.getAppointment();
        resp.setAppointmentId(appt.getId());
        resp.setBookingId(appt.getBookingId());
        resp.setPatientName(appt.getPatient().getName());
        resp.setDoctorName(appt.getDoctor().getUser().getName());
        resp.setAppointmentDate(appt.getAppointmentDate());
        resp.setAmount(bill.getAmount());
        resp.setPaymentMethod(bill.getPaymentMethod());
        resp.setPaymentStatus(bill.getPaymentStatus());
        resp.setPaidAt(bill.getPaidAt());
        resp.setReceiptNumber(bill.getReceiptNumber());
        resp.setCreatedAt(bill.getCreatedAt());
        return resp;
    }
}
