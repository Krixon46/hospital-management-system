package com.hospital.backend.dto;

public class DoctorResponse {

    private Long id;
    private String name;
    private String email;
    private String department;
    private String degree;
    private int yearsOfExperience;
    private String profilePicUrl;
    private String signatureUrl;

    public DoctorResponse() {
    }

    public DoctorResponse(Long id, String name, String email,
                          String department, String degree,
                          int yearsOfExperience, String profilePicUrl,
                          String signatureUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.department = department;
        this.degree = degree;
        this.yearsOfExperience = yearsOfExperience;
        this.profilePicUrl = profilePicUrl;
        this.signatureUrl = signatureUrl;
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

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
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

    public String getProfilePicUrl() {
        return profilePicUrl;
    }

    public void setProfilePicUrl(String profilePicUrl) {
        this.profilePicUrl = profilePicUrl;
    }

    public String getSignatureUrl() {
        return signatureUrl;
    }

    public void setSignatureUrl(String signatureUrl) {
        this.signatureUrl = signatureUrl;
    }
}