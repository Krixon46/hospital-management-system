package com.hospital.backend.dto;

public class HospitalResponse {

    private Long id;
    private String name;
    private String address;
    private String city;
    private String phone;
    private String departments;
    private String servicesOffered;
    private boolean is24Hours;

    public HospitalResponse() {
    }

    public HospitalResponse(Long id, String name, String address, String city,
                            String phone, String departments,
                            String servicesOffered, boolean is24Hours) {
        this.id = id;
        this.name = name;
        this.address = address;
        this.city = city;
        this.phone = phone;
        this.departments = departments;
        this.servicesOffered = servicesOffered;
        this.is24Hours = is24Hours;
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

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getCity() {
        return city;
    }

    public void setCity(String city) {
        this.city = city;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getDepartments() {
        return departments;
    }

    public void setDepartments(String departments) {
        this.departments = departments;
    }

    public String getServicesOffered() {
        return servicesOffered;
    }

    public void setServicesOffered(String servicesOffered) {
        this.servicesOffered = servicesOffered;
    }

    public boolean isIs24Hours() {
        return is24Hours;
    }

    public void setIs24Hours(boolean is24Hours) {
        this.is24Hours = is24Hours;
    }
}
