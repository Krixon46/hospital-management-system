package com.hospital.backend.dto;

public class ServiceCategoryResponse {

    private Long id;
    private String name;
    private String slug;
    private String description;
    private String iconName;
    private String relatedDepartments;

    public ServiceCategoryResponse() {
    }

    public ServiceCategoryResponse(Long id, String name, String slug,
                                   String description, String iconName,
                                   String relatedDepartments) {
        this.id = id;
        this.name = name;
        this.slug = slug;
        this.description = description;
        this.iconName = iconName;
        this.relatedDepartments = relatedDepartments;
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
