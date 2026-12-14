package com.vvrealestate.entity;

import com.vvrealestate.entity.DomainEnums.PublicationStatus;
import com.vvrealestate.entity.DomainEnums.RecommendationType;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "feedback")
public class Feedback {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "appointment_id", nullable = false, unique = true)
    private Appointment appointment;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "customer_id", nullable = false)
    private Customer customer;

    @Column(nullable = false)
    private int rating;

    @Column(name = "consultation_experience", length = 500)
    private String consultationExperience;

    @Column(columnDefinition = "TEXT")
    private String comments;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private RecommendationType recommendation;

    @Column(name = "publication_consent", nullable = false)
    private boolean publicationConsent = false;

    @Enumerated(EnumType.STRING)
    @Column(name = "publication_status", nullable = false, length = 30)
    private PublicationStatus publicationStatus = PublicationStatus.PENDING;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Appointment getAppointment() { return appointment; }
    public void setAppointment(Appointment appointment) { this.appointment = appointment; }
    public Customer getCustomer() { return customer; }
    public void setCustomer(Customer customer) { this.customer = customer; }
    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }
    public String getConsultationExperience() { return consultationExperience; }
    public void setConsultationExperience(String consultationExperience) { this.consultationExperience = consultationExperience; }
    public String getComments() { return comments; }
    public void setComments(String comments) { this.comments = comments; }
    public RecommendationType getRecommendation() { return recommendation; }
    public void setRecommendation(RecommendationType recommendation) { this.recommendation = recommendation; }
    public boolean isPublicationConsent() { return publicationConsent; }
    public void setPublicationConsent(boolean publicationConsent) { this.publicationConsent = publicationConsent; }
    public PublicationStatus getPublicationStatus() { return publicationStatus; }
    public void setPublicationStatus(PublicationStatus publicationStatus) { this.publicationStatus = publicationStatus; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
