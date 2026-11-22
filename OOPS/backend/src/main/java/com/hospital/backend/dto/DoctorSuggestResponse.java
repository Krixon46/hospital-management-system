package com.hospital.backend.dto;

public class DoctorSuggestResponse {

    private Long id;
    private String name;
    private String department;
    private String hospitalName;

    public DoctorSuggestResponse() {
    }

    public DoctorSuggestResponse(Long id, String name) {
        this.id = id;
        this.name = name;
    }

    public DoctorSuggestResponse(Long id, String name, String department, String hospitalName) {
        this.id = id;
        this.name = name;
        this.department = department;
        this.hospitalName = hospitalName;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getHospitalName() { return hospitalName; }
    public void setHospitalName(String hospitalName) { this.hospitalName = hospitalName; }
}
