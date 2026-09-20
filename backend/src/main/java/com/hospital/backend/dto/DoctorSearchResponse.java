package com.hospital.backend.dto;

public class DoctorSearchResponse {

    private Long id;
    private String name;
    private String department;
    private String degree;
    private int yearsOfExperience;

    public DoctorSearchResponse() {
    }

    public DoctorSearchResponse(Long id, String name, String department,
                                String degree, int yearsOfExperience) {
        this.id = id;
        this.name = name;
        this.department = department;
        this.degree = degree;
        this.yearsOfExperience = yearsOfExperience;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public String getDegree() {
        return degree;
    }

    public void setDegree(String degree) {
        this.degree = degree;
    }

    public int getYearsOfExperience() {
        return yearsOfExperience;
    }

    public void setYearsOfExperience(int yearsOfExperience) {
        this.yearsOfExperience = yearsOfExperience;
    }
}
