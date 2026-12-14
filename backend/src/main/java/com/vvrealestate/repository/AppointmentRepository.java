package com.vvrealestate.repository;

import com.vvrealestate.entity.Appointment;
import com.vvrealestate.entity.DomainEnums.AppointmentStatus;
import com.vvrealestate.entity.DomainEnums.ConsultationType;
import jakarta.persistence.LockModeType;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AppointmentRepository extends JpaRepository<Appointment, Long> {
    Optional<Appointment> findByReferenceId(String referenceId);
    Optional<Appointment> findByManagementToken(String managementToken);
    Optional<Appointment> findByFeedbackToken(String feedbackToken);
    Optional<Appointment> findByEnquiryId(Long enquiryId);

    long countByStatus(AppointmentStatus status);
    long countByConsultationType(ConsultationType consultationType);
    long countByStartTimeBetweenAndStatusIn(LocalDateTime start, LocalDateTime end, List<AppointmentStatus> statuses);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("SELECT a FROM Appointment a WHERE a.status IN :activeStatuses AND a.startTime < :endTime AND a.endTime > :startTime")
    List<Appointment> findOverlappingActiveAppointmentsForUpdate(
            @Param("activeStatuses") List<AppointmentStatus> activeStatuses,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Query("SELECT a FROM Appointment a WHERE a.status IN :activeStatuses AND a.startTime < :endTime AND a.endTime > :startTime")
    List<Appointment> findActiveInWindow(
            @Param("activeStatuses") List<AppointmentStatus> activeStatuses,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.customer c JOIN FETCH a.enquiry e WHERE " +
           "(:status IS NULL OR a.status = :status) AND " +
           "(:consultationType IS NULL OR a.consultationType = :consultationType) AND " +
           "(:fromDate IS NULL OR a.startTime >= :fromDate) AND " +
           "(:toDate IS NULL OR a.startTime <= :toDate)")
    Page<Appointment> findFiltered(
            @Param("status") AppointmentStatus status,
            @Param("consultationType") ConsultationType consultationType,
            @Param("fromDate") LocalDateTime fromDate,
            @Param("toDate") LocalDateTime toDate,
            Pageable pageable);

    @Query("SELECT a FROM Appointment a JOIN FETCH a.customer JOIN FETCH a.enquiry ORDER BY a.startTime ASC")
    List<Appointment> findAllWithDetails();
}
