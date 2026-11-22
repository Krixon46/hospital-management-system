package com.hospital.backend.dto;

public class DoctorSearchResponse {

    private Long id;
    private String name;
    private String department;
    private String degree;
    private int yearsOfExperience;
    private Long hospitalId;
    private String hospitalName;
    private String hospitalCity;
    private String profilePicUrl;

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

    public DoctorSearchResponse(Long id, String name, String department,
                                String degree, int yearsOfExperience,
                                Long hospitalId, String hospitalName,
                                String hospitalCity, String profilePicUrl) {
        this.id = id;
        this.name = name;
        this.department = department;
        this.degree = degree;
        this.yearsOfExperience = yearsOfExperience;
        this.hospitalId = hospitalId;
        this.hospitalName = hospitalName;
        this.hospitalCity = hospitalCity;
        this.profilePicUrl = profilePicUrl;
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

    public Long getHospitalId() {
        return hospitalId;
    }

    public void setHospitalId(Long hospitalId) {
        this.hospitalId = hospitalId;
    }

    public String getHospitalName() {
        return hospitalName;
    }

    public void setHospitalName(String hospitalName) {
        this.hospitalName = hospitalName;
    }

    public String getHospitalCity() {
        return hospitalCity;
    }

    public void setHospitalCity(String hospitalCity) {
        this.hospitalCity = hospitalCity;
    }

    public String getProfilePicUrl() {
        return profilePicUrl;
    }

    public void setProfilePicUrl(String profilePicUrl) {
        this.profilePicUrl = profilePicUrl;
    }

    private String shiftBlock;
    private String workingDays;

    public String getShiftBlock() {
        return shiftBlock;
    }

    public void setShiftBlock(String shiftBlock) {
        this.shiftBlock = shiftBlock;
    }

    public String getWorkingDays() {
        return workingDays;
    }

    public void setWorkingDays(String workingDays) {
        this.workingDays = workingDays;
    }
}
