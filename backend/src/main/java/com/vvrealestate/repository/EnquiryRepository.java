package com.vvrealestate.repository;

import com.vvrealestate.entity.Enquiry;
import com.vvrealestate.entity.DomainEnums.EnquiryStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface EnquiryRepository extends JpaRepository<Enquiry, Long> {
    Optional<Enquiry> findByReferenceId(String referenceId);
    long countByStatus(EnquiryStatus status);

    @Query("SELECT e FROM Enquiry e JOIN FETCH e.customer c WHERE " +
           "(:status IS NULL OR e.status = :status) AND " +
           "(:q IS NULL OR LOWER(c.fullName) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR c.mobileNumber LIKE CONCAT('%', :q, '%') " +
           "OR LOWER(e.referenceId) LIKE LOWER(CONCAT('%', :q, '%')))")
    Page<Enquiry> findFiltered(@Param("status") EnquiryStatus status, @Param("q") String q, Pageable pageable);

    @Query("SELECT e FROM Enquiry e JOIN FETCH e.customer LEFT JOIN FETCH e.preferredLocations ORDER BY e.createdAt DESC")
    List<Enquiry> findAllWithDetails();

    List<Enquiry> findByStatusInAndUpdatedAtBefore(List<EnquiryStatus> statuses, LocalDateTime before);
}
