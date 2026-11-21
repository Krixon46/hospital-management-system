package com.hospital.backend.entity;

import jakarta.persistence.*;
import java.time.LocalDate;

@Entity
public class InventoryManager {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer age;

    private String phoneNumber;

    private LocalDate joiningDate;

    @ManyToOne
    private Hospital campus;

    @OneToOne
    private User user;

    public InventoryManager() {
    }

    public Long getId() { return id; }

    public Integer getAge() { return age; }

    public void setAge(Integer age) { this.age = age; }

    public String getPhoneNumber() { return phoneNumber; }

    public void setPhoneNumber(String phoneNumber) { this.phoneNumber = phoneNumber; }

    public LocalDate getJoiningDate() { return joiningDate; }

    public void setJoiningDate(LocalDate joiningDate) { this.joiningDate = joiningDate; }

    public Hospital getCampus() { return campus; }

    public void setCampus(Hospital campus) { this.campus = campus; }

    public User getUser() { return user; }

    public void setUser(User user) { this.user = user; }
}
