package com.vvrealestate.dto;

import com.vvrealestate.entity.DomainEnums.*;
import com.vvrealestate.validation.IndianMobile;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class AdminDtos {
    private AdminDtos() {}

    public record LoginRequest(
            @NotBlank(message = "Username is required") String username,
            @NotBlank(message = "Password is required") String password
    ) {}

    public record AdminUserResponse(
            Long id,
            String username,
            String role
    ) {}

    public record DashboardStatsResponse(
            long totalEnquiries,
            long newEnquiries,
            long pendingAppointments,
            long confirmedAppointments,
            long todaysAppointments,
            long completedConsultations,
            long phoneConsultations,
            long inPersonConsultations,
            Double averageRating,
            long totalFeedbackCount,
            List<ChartPoint> monthlyEnquiries,
            List<ChartPoint> propertyTypeDistribution,
            List<ChartPoint> locationPreferences,
            List<ChartPoint> budgetDistribution,
            List<ChartPoint> consultationOutcomes
    ) {}

    public record ChartPoint(
            String label,
            long count
    ) {}

    public record CustomerSummaryResponse(
            Long id,
            String fullName,
            String mobileNumber,
            String email,
            String currentArea,
            String preferredLanguage,
            LocalDateTime consentTimestamp,
            LocalDateTime createdAt,
            long enquiryCount,
            long appointmentCount
    ) {}

    public record EnquiryDetailResponse(
            Long id,
            String referenceId,
            Long customerId,
            String customerName,
            String mobileNumber,
            String email,
            String currentArea,
            String preferredLanguage,
            EnquiryType enquiryType,
            TransactionType transactionType,
            PropertyType propertyType,
            String propertySubtype,
            String preferredLandArea,
            String landAreaUnit,
            BigDecimal budgetMin,
            BigDecimal budgetMax,
            String budgetPreference,
            String leaseDuration,
            List<String> preferredLocations,
            String customLocation,
            String additionalRequirements,
            String internalNotes,
            EnquiryStatus status,
            LocalDateTime createdAt,
            LocalDateTime updatedAt,
            List<FollowUpResponse> followUps
    ) {}

    public record UpdateEnquiryRequest(
            EnquiryStatus status,
            @Size(max = 2000) String internalNotes
    ) {}

    public record FollowUpRequest(
            @NotNull Long enquiryId,
            @NotNull LocalDateTime followUpDate,
            @Size(max = 1000) String notes,
            FollowUpStatus status
    ) {}

    public record FollowUpUpdateRequest(
            LocalDateTime followUpDate,
            @Size(max = 1000) String notes,
            FollowUpStatus status
    ) {}

    public record FollowUpResponse(
            Long id,
            Long enquiryId,
            String enquiryReferenceId,
            String customerName,
            String mobileNumber,
            LocalDateTime followUpDate,
            String notes,
            FollowUpStatus status,
            LocalDateTime createdAt
    ) {}

    public record AppointmentDetailResponse(
            Long id,
            String referenceId,
            String enquiryReferenceId,
            Long customerId,
            String customerName,
            String mobileNumber,
            String currentArea,
            String preferredLanguage,
            TransactionType transactionType,
            PropertyType propertyType,
            String budgetPreference,
            ConsultationType consultationType,
            LocalDateTime startTime,
            LocalDateTime endTime,
            AppointmentStatus status,
            String internalNotes,
            String managementLink,
            String feedbackLink,
            boolean feedbackSubmitted,
            LocalDateTime createdAt
    ) {}

    public record UpdateAppointmentRequest(
            AppointmentStatus status,
            ConsultationType consultationType,
            LocalDateTime startTime,
            @Size(max = 2000) String internalNotes
    ) {}

    public record ManualAppointmentRequest(
            @NotBlank String fullName,
            @NotBlank @IndianMobile String mobileNumber,
            @NotBlank String currentArea,
            String preferredLanguage,
            @NotNull TransactionType transactionType,
            @NotNull PropertyType propertyType,
            String propertySubtype,
            String budgetPreference,
            @NotNull ConsultationType consultationType,
            @NotNull LocalDateTime startTime,
            String internalNotes
    ) {}

    public record BlockedSlotRequest(
            @NotNull LocalDateTime startTime,
            @NotNull LocalDateTime endTime,
            @Size(max = 255) String reason
    ) {}

    public record BlockedSlotResponse(
            Long id,
            LocalDateTime startTime,
            LocalDateTime endTime,
            String reason
    ) {}

    public record AdminFeedbackResponse(
            Long id,
            Long appointmentId,
            String appointmentReferenceId,
            String customerName,
            String currentArea,
            int rating,
            String consultationExperience,
            String comments,
            RecommendationType recommendation,
            boolean publicationConsent,
            PublicationStatus publicationStatus,
            LocalDateTime createdAt
    ) {}

    public record UpdateFeedbackRequest(
            @NotNull PublicationStatus publicationStatus
    ) {}

    public record BusinessHoursUpdateDto(
            @Min(1) @Max(7) int dayOfWeek,
            @NotBlank String openingTime,
            @NotBlank String closingTime,
            boolean active
    ) {}

    public record LocationUpdateDto(
            Long id,
            @NotBlank String locationName,
            @NotBlank String tamilName,
            int displayOrder,
            boolean active
    ) {}

    public record BudgetOptionUpdateDto(
            Long id,
            @NotNull TransactionType transactionType,
            BigDecimal minimumAmount,
            BigDecimal maximumAmount,
            @NotBlank String label,
            @NotBlank String tamilLabel,
            int displayOrder,
            boolean active
    ) {}

    public record ServiceUpdateDto(
            Long id,
            @NotBlank String slug,
            @NotBlank String serviceName,
            @NotBlank String tamilName,
            @NotBlank String description,
            @NotBlank String tamilDescription,
            @NotNull ServiceCategory category,
            String externalUrl,
            int displayOrder,
            boolean active
    ) {}

    public record AdminSettingsResponse(
            Map<String, String> settings,
            List<BusinessHoursUpdateDto> workingHours,
            List<LocationUpdateDto> locations,
            List<BudgetOptionUpdateDto> budgetOptions,
            List<ServiceUpdateDto> services
    ) {}

    public record UpdateSettingsRequest(
            Map<String, String> settings,
            List<BusinessHoursUpdateDto> workingHours,
            List<LocationUpdateDto> locations,
            List<BudgetOptionUpdateDto> budgetOptions,
            List<ServiceUpdateDto> services
    ) {}

    public record AuditLogResponse(
            Long id,
            Long adminId,
            String action,
            String resourceType,
            String resourceId,
            String details,
            LocalDateTime timestamp
    ) {}
}
