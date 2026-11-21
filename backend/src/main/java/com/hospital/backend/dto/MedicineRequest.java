package com.hospital.backend.dto;

import jakarta.validation.constraints.NotBlank;
import java.time.LocalDate;

public class MedicineRequest {

    @NotBlank(message = "Medicine name is required")
    private String name;

    private String description;

    private String category;

    private Integer quantity;

    private String stockStatus; // "IN_STOCK", "LOW_STOCK", "OUT_OF_STOCK"

    private LocalDate expiryDate;

    private Long hospitalId;

    public String getName() { return name; }

    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }

    public void setDescription(String description) { this.description = description; }

    public String getCategory() { return category; }

    public void setCategory(String category) { this.category = category; }

    public Integer getQuantity() { return quantity; }

    public void setQuantity(Integer quantity) { this.quantity = quantity; }

    public String getStockStatus() { return stockStatus; }

    public void setStockStatus(String stockStatus) { this.stockStatus = stockStatus; }

    public LocalDate getExpiryDate() { return expiryDate; }

    public void setExpiryDate(LocalDate expiryDate) { this.expiryDate = expiryDate; }

    public Long getHospitalId() { return hospitalId; }

    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }
}
