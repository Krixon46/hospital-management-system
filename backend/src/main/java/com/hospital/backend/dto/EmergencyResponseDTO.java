package com.hospital.backend.dto;

public class EmergencyResponseDTO {

    private String message;
    private String estimatedArrival;
    private Long requestId;
    private String ambulanceNumber;

    public EmergencyResponseDTO() {
    }

    public EmergencyResponseDTO(String message, String estimatedArrival, Long requestId) {
        this.message = message;
        this.estimatedArrival = estimatedArrival;
        this.requestId = requestId;
    }

    public EmergencyResponseDTO(String message, String estimatedArrival, Long requestId, String ambulanceNumber) {
        this.message = message;
        this.estimatedArrival = estimatedArrival;
        this.requestId = requestId;
        this.ambulanceNumber = ambulanceNumber;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEstimatedArrival() { return estimatedArrival; }
    public void setEstimatedArrival(String estimatedArrival) { this.estimatedArrival = estimatedArrival; }

    public Long getRequestId() { return requestId; }
    public void setRequestId(Long requestId) { this.requestId = requestId; }

    public String getAmbulanceNumber() { return ambulanceNumber; }
    public void setAmbulanceNumber(String ambulanceNumber) { this.ambulanceNumber = ambulanceNumber; }
}
