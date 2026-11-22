package com.hospital.backend.dto;

import java.time.LocalDate;

public class InventoryManagerResponse {

    private Long id;
    private String name;
    private String email;
    private Integer age;
    private String phoneNumber;
    private LocalDate joiningDate;
    private Long campusId;
    private String campusName;
    private String profilePicUrl;

    public InventoryManagerResponse() {}

    public InventoryManagerResponse(Long id, String name, String email, Integer age,
                                     String phoneNumber, LocalDate joiningDate,
                                     Long campusId, String campusName, String profilePicUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.age = age;
        this.phoneNumber = phoneNumber;
        this.joiningDate = joiningDate;
        this.campusId = campusId;
        this.campusName = campusName;
        this.profilePicUrl = profilePicUrl;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public Integer getAge() { return age; }
    public void setAge(Integer age) { this.age = age; }

    public String getPhoneNumber() { return phoneNumber; }
    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public LocalDate getJoiningDate() { return joiningDate; }
    public void setJoiningDate(LocalDate joiningDate) { this.joiningDate = joiningDate; }

    public Long getCampusId() { return campusId; }
    public void setCampusId(Long campusId) { this.campusId = campusId; }

    public String getCampusName() { return campusName; }
    public void setCampusName(String campusName) { this.campusName = campusName; }

    public String getProfilePicUrl() { return profilePicUrl; }
    public void setProfilePicUrl(String profilePicUrl) { this.profilePicUrl = profilePicUrl; }
}
