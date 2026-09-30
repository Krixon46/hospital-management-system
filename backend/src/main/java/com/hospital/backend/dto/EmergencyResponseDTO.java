package com.hospital.backend.dto;

public class EmergencyResponseDTO {

    private String message;
    private String estimatedArrival;
    private Long requestId;

    public EmergencyResponseDTO() {
    }

    public EmergencyResponseDTO(String message, String estimatedArrival, Long requestId) {
        this.message = message;
        this.estimatedArrival = estimatedArrival;
        this.requestId = requestId;
    }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public String getEstimatedArrival() { return estimatedArrival; }
    public void setEstimatedArrival(String estimatedArrival) { this.estimatedArrival = estimatedArrival; }

    public Long getRequestId() { return requestId; }
    public void setRequestId(Long requestId) { this.requestId = requestId; }
}
