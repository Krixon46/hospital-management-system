package com.hospital.backend.entity;
import jakarta.persistence.*;

@Entity
public class Doctor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String department;

    private String degree;

    private int yearsOfExperience;

    private String signatureUrl;

    // Working days: comma-separated e.g. "MON,TUE,WED,THU,FRI,SAT"
    @Column(length = 100)
    private String workingDays = "MON,TUE,WED,THU,FRI,SAT";

    // Shift block: "MORNING" (10:00-14:00) or "EVENING" (17:00-20:00)
    @Column(length = 20)
    private String shiftBlock = "MORNING";

    @ManyToOne
    private Hospital hospital;

    @OneToOne
    private User user;

    public Doctor() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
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

    public String getSignatureUrl() {
        return signatureUrl;
    }

    public void setSignatureUrl(String signatureUrl) {
        this.signatureUrl = signatureUrl;
    }

    public String getWorkingDays() {
        return workingDays != null ? workingDays : "MON,TUE,WED,THU,FRI,SAT";
    }

    public void setWorkingDays(String workingDays) {
        this.workingDays = workingDays;
    }

    public String getShiftBlock() {
        return shiftBlock != null ? shiftBlock : "MORNING";
    }

    public void setShiftBlock(String shiftBlock) {
        this.shiftBlock = shiftBlock;
    }

    public Hospital getHospital() {
        return hospital;
    }

    public void setHospital(Hospital hospital) {
        this.hospital = hospital;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }
}