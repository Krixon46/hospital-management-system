package com.hospital.backend.entity;

import jakarta.persistence.*;

@Entity
public class ServiceCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String name;

    @Column(nullable = false, unique = true)
    private String slug;

    @Column(length = 500)
    private String description;

    /** Icon name used in the frontend (e.g. "heart", "stethoscope") */
    private String iconName;

    /** Comma-separated list of departments that belong to this service category */
    @Column(length = 1000)
    private String relatedDepartments;

    public ServiceCategory() {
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

    public String getSlug() {
        return slug;
    }

    public void setSlug(String slug) {
        this.slug = slug;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getIconName() {
        return iconName;
    }

    public void setIconName(String iconName) {
        this.iconName = iconName;
    }

    public String getRelatedDepartments() {
        return relatedDepartments;
    }

    public void setRelatedDepartments(String relatedDepartments) {
        this.relatedDepartments = relatedDepartments;
    }
}
