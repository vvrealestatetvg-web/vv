package com.vvrealestate.entity;

import com.vvrealestate.entity.DomainEnums.*;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.LinkedHashSet;
import java.util.Set;

@Entity
@Table(name = "enquiries")
public class Enquiry {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "reference_id", nullable = false, unique = true, length = 40)
    private String referenceId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Enumerated(EnumType.STRING)
    @Column(name = "enquiry_type", nullable = false, length = 40)
    private EnquiryType enquiryType;

    @Enumerated(EnumType.STRING)
    @Column(name = "transaction_type", nullable = false, length = 30)
    private TransactionType transactionType;

    @Enumerated(EnumType.STRING)
    @Column(name = "property_type", nullable = false, length = 40)
    private PropertyType propertyType;

    @Column(name = "property_subtype", length = 80)
    private String propertySubtype;

    @Column(name = "preferred_land_area", length = 60)
    private String preferredLandArea;

    @Column(name = "land_area_unit", length = 30)
    private String landAreaUnit;

    @Column(name = "budget_min", precision = 15, scale = 2)
    private BigDecimal budgetMin;

    @Column(name = "budget_max", precision = 15, scale = 2)
    private BigDecimal budgetMax;

    @Column(name = "budget_preference", length = 150)
    private String budgetPreference;

    @Column(name = "lease_duration", length = 80)
    private String leaseDuration;

    @Column(name = "custom_location", length = 200)
    private String customLocation;

    @Column(name = "additional_requirements", columnDefinition = "TEXT")
    private String additionalRequirements;

    @Column(name = "internal_notes", columnDefinition = "TEXT")
    private String internalNotes;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 40)
    private EnquiryStatus status = EnquiryStatus.NEW;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
        name = "enquiry_locations",
        joinColumns = @JoinColumn(name = "enquiry_id"),
        inverseJoinColumns = @JoinColumn(name = "location_id")
    )
    private Set<Location> preferredLocations = new LinkedHashSet<>();

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public String getReferenceId() { return referenceId; }
    public void setReferenceId(String referenceId) { this.referenceId = referenceId; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public EnquiryType getEnquiryType() { return enquiryType; }
    public void setEnquiryType(EnquiryType enquiryType) { this.enquiryType = enquiryType; }
    public TransactionType getTransactionType() { return transactionType; }
    public void setTransactionType(TransactionType transactionType) { this.transactionType = transactionType; }
    public PropertyType getPropertyType() { return propertyType; }
    public void setPropertyType(PropertyType propertyType) { this.propertyType = propertyType; }
    public String getPropertySubtype() { return propertySubtype; }
    public void setPropertySubtype(String propertySubtype) { this.propertySubtype = propertySubtype; }
    public String getPreferredLandArea() { return preferredLandArea; }
    public void setPreferredLandArea(String preferredLandArea) { this.preferredLandArea = preferredLandArea; }
    public String getLandAreaUnit() { return landAreaUnit; }
    public void setLandAreaUnit(String landAreaUnit) { this.landAreaUnit = landAreaUnit; }
    public BigDecimal getBudgetMin() { return budgetMin; }
    public void setBudgetMin(BigDecimal budgetMin) { this.budgetMin = budgetMin; }
    public BigDecimal getBudgetMax() { return budgetMax; }
    public void setBudgetMax(BigDecimal budgetMax) { this.budgetMax = budgetMax; }
    public String getBudgetPreference() { return budgetPreference; }
    public void setBudgetPreference(String budgetPreference) { this.budgetPreference = budgetPreference; }
    public String getLeaseDuration() { return leaseDuration; }
    public void setLeaseDuration(String leaseDuration) { this.leaseDuration = leaseDuration; }
    public String getCustomLocation() { return customLocation; }
    public void setCustomLocation(String customLocation) { this.customLocation = customLocation; }
    public String getAdditionalRequirements() { return additionalRequirements; }
    public void setAdditionalRequirements(String additionalRequirements) { this.additionalRequirements = additionalRequirements; }
    public String getInternalNotes() { return internalNotes; }
    public void setInternalNotes(String internalNotes) { this.internalNotes = internalNotes; }
    public EnquiryStatus getStatus() { return status; }
    public void setStatus(EnquiryStatus status) { this.status = status; }
    public Set<Location> getPreferredLocations() { return preferredLocations; }
    public void setPreferredLocations(Set<Location> preferredLocations) { this.preferredLocations = preferredLocations; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
}
