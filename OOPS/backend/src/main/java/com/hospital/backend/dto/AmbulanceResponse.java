package com.hospital.backend.dto;

import java.time.LocalDateTime;

public class AmbulanceResponse {
    private Long id;
    private String vehicleNumber;
    private String status;
    private Long hospitalId;
    private String hospitalName;
    private LocalDateTime lastUpdated;

    public AmbulanceResponse() {}

    public AmbulanceResponse(Long id, String vehicleNumber, String status,
                              Long hospitalId, String hospitalName, LocalDateTime lastUpdated) {
        this.id = id;
        this.vehicleNumber = vehicleNumber;
        this.status = status;
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.lastUpdated = lastUpdated;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getVehicleNumber() { return vehicleNumber; }
    public void setVehicleNumber(String vehicleNumber) { this.vehicleNumber = vehicleNumber; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public Long getHospitalId() { return hospitalId; }
    public void setHospitalId(Long hospitalId) { this.hospitalId = hospitalId; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }

    public LocalDateTime getLastUpdated() { return lastUpdated; }
    public void setLastUpdated(LocalDateTime lastUpdated) { this.lastUpdated = lastUpdated; }
}

