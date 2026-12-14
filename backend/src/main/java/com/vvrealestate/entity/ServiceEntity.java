package com.vvrealestate.entity;

import com.vvrealestate.entity.DomainEnums.ServiceCategory;
import jakarta.persistence.*;

@Entity
@Table(name = "services")
public class ServiceEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true, length = 80)
    private String slug;

    @Column(name = "service_name", nullable = false, length = 150)
    private String serviceName;

    @Column(name = "tamil_name", nullable = false, length = 150)
    private String tamilName;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;

    @Column(name = "tamil_description", nullable = false, columnDefinition = "TEXT")
    private String tamilDescription;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private ServiceCategory category = ServiceCategory.BUSINESS;

    @Column(name = "external_url", length = 500)
    private String externalUrl;

    @Column(name = "display_order", nullable = false)
    private int displayOrder = 0;

    @Column(nullable = false)
    private boolean active = true;

    public Long getId() { return id; }
    public String getSlug() { return slug; }
    public void setSlug(String slug) { this.slug = slug; }
    public String getServiceName() { return serviceName; }
    public void setServiceName(String serviceName) { this.serviceName = serviceName; }
    public String getTamilName() { return tamilName; }
    public void setTamilName(String tamilName) { this.tamilName = tamilName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getTamilDescription() { return tamilDescription; }
    public void setTamilDescription(String tamilDescription) { this.tamilDescription = tamilDescription; }
    public ServiceCategory getCategory() { return category; }
    public void setCategory(ServiceCategory category) { this.category = category; }
    public String getExternalUrl() { return externalUrl; }
    public void setExternalUrl(String externalUrl) { this.externalUrl = externalUrl; }
    public int getDisplayOrder() { return displayOrder; }
    public void setDisplayOrder(int displayOrder) { this.displayOrder = displayOrder; }
    public boolean isActive() { return active; }
    public void setActive(boolean active) { this.active = active; }
}
