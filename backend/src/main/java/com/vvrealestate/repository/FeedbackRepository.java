package com.vvrealestate.repository;

import com.vvrealestate.entity.Feedback;
import com.vvrealestate.entity.DomainEnums.PublicationStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;
import java.util.Optional;

public interface FeedbackRepository extends JpaRepository<Feedback, Long> {
    Optional<Feedback> findByAppointmentId(Long appointmentId);
    boolean existsByAppointmentId(Long appointmentId);

    @Query("SELECT f FROM Feedback f JOIN FETCH f.customer JOIN FETCH f.appointment " +
           "WHERE f.publicationConsent = TRUE AND f.publicationStatus = :status ORDER BY f.createdAt DESC")
    List<Feedback> findPublicTestimonials(PublicationStatus status);

    @Query("SELECT f FROM Feedback f JOIN FETCH f.customer JOIN FETCH f.appointment ORDER BY f.createdAt DESC")
    List<Feedback> findAllWithDetails();

    @Query("SELECT AVG(f.rating) FROM Feedback f")
    Double findAverageRating();
}
