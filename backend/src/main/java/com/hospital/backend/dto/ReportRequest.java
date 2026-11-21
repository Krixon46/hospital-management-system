package com.hospital.backend.dto;

import jakarta.validation.constraints.NotNull;
import java.util.List;

public class ReportRequest {

    @NotNull(message = "Appointment ID is required")
    private Long appointmentId;

    private String symptoms;

    private String medicinePrescribed;

    private String medicineDose;

    private List<PrescribedItem> prescribedItems;

    public static class PrescribedItem {
        private Long medicineId;
        private String medicineName;
        private Integer quantity;

        public PrescribedItem() {}

        public PrescribedItem(Long medicineId, String medicineName, Integer quantity) {
            this.medicineId = medicineId;
            this.medicineName = medicineName;
            this.quantity = quantity;
        }

        public Long getMedicineId() { return medicineId; }
        public void setMedicineId(Long medicineId) { this.medicineId = medicineId; }

        public String getMedicineName() { return medicineName; }
        public void setMedicineName(String medicineName) { this.medicineName = medicineName; }

        public Integer getQuantity() { return quantity; }
        public void setQuantity(Integer quantity) { this.quantity = quantity; }
    }

    public Long getAppointmentId() {
        return appointmentId;
    }

    public void setAppointmentId(Long appointmentId) {
        this.appointmentId = appointmentId;
    }

    public String getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(String symptoms) {
        this.symptoms = symptoms;
    }

    public String getMedicinePrescribed() {
        return medicinePrescribed;
    }

    public void setMedicinePrescribed(String medicinePrescribed) {
        this.medicinePrescribed = medicinePrescribed;
    }

    public String getMedicineDose() {
        return medicineDose;
    }

    public void setMedicineDose(String medicineDose) {
        this.medicineDose = medicineDose;
    }

    public List<PrescribedItem> getPrescribedItems() {
        return prescribedItems;
    }

    public void setPrescribedItems(List<PrescribedItem> prescribedItems) {
        this.prescribedItems = prescribedItems;
    }
}
