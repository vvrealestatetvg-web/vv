package com.vvrealestate.dto;

import com.vvrealestate.entity.DomainEnums.*;
import com.vvrealestate.validation.IndianMobile;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

public final class PublicDtos {
    private PublicDtos() {}

    public record BusinessInfoResponse(
            String businessName,
            String founderName,
            String establishedYear,
            String officeAddress,
            String officeAddressTamil,
            String contactNumber,
            String whatsappNumber,
            boolean whatsappEnabled,
            String googleMapsUrl,
            String taglineEn,
            String taglineTa,
            String workingHoursMonSat,
            String workingHoursSun,
            int appointmentDurationMinutes,
            String officePhotoUrl,
            List<BusinessHoursItem> workingHours
    ) {}

    public record BusinessHoursItem(
            int dayOfWeek,
            String openingTime,
            String closingTime,
            boolean active
    ) {}

    public record ServiceResponse(
            Long id,
            String slug,
            String serviceName,
            String tamilName,
            String description,
            String tamilDescription,
            ServiceCategory category,
            String externalUrl
    ) {}

    public record LocationResponse(
            Long id,
            String locationName,
            String tamilName
    ) {}

    public record BudgetOptionResponse(
            Long id,
            TransactionType transactionType,
            BigDecimal minimumAmount,
            BigDecimal maximumAmount,
            String label,
            String tamilLabel
    ) {}

    public record SlotItem(
            String startTime,
            String endTime,
            String label,
            boolean available,
            String reason
    ) {}

    public record AvailableSlotsResponse(
            LocalDate date,
            String timezone,
            int durationMinutes,
            boolean open,
            List<SlotItem> slots
    ) {}

    public record TestimonialResponse(
            Long id,
            String customerName,
            String locality,
            int rating,
            String consultationExperience,
            String comments,
            RecommendationType recommendation,
            LocalDateTime createdAt
    ) {}

    public record EnquiryRequest(
            @NotNull(message = "Enquiry type is required")
            EnquiryType enquiryType,

            @NotNull(message = "Transaction type is required")
            TransactionType transactionType,

            @NotNull(message = "Property type is required")
            PropertyType propertyType,

            @Size(max = 80)
            String propertySubtype,

            @Size(max = 60)
            String preferredLandArea,

            @Size(max = 30)
            String landAreaUnit,

            BigDecimal budgetMin,
            BigDecimal budgetMax,

            @Size(max = 150)
            String budgetPreference,

            @Size(max = 80)
            String leaseDuration,

            List<Long> locationIds,

            @Size(max = 200)
            String customLocation,

            @Size(max = 2000)
            String additionalRequirements,

            @NotBlank(message = "Full name is required")
            @Size(min = 2, max = 150)
            String fullName,

            @NotBlank(message = "Mobile number is required")
            @IndianMobile
            String mobileNumber,

            @Email(message = "Please enter a valid email address")
            @Size(max = 150)
            String email,

            @NotBlank(message = "Current residential area is required")
            @Size(min = 2, max = 150)
            String currentArea,

            @NotBlank(message = "Preferred language is required")
            @Pattern(regexp = "^(en|ta)$", message = "Language must be 'en' or 'ta'")
            String preferredLanguage,

            @AssertTrue(message = "Consent to contact is required")
            boolean consentGiven,

            // Optional scheduling details when booking from consultation wizard
            ConsultationType consultationType,
            LocalDateTime appointmentStartTime,

            // Honeypot spam prevention field (must stay blank)
            String website
    ) {}

    public record EnquirySubmissionResponse(
            String enquiryReferenceId,
            String appointmentReferenceId,
            String managementToken,
            String status,
            ConsultationType consultationType,
            LocalDateTime appointmentStartTime,
            LocalDateTime appointmentEndTime,
            String message
    ) {}

    public record AppointmentBookingRequest(
            @NotBlank(message = "Enquiry reference ID is required")
            String enquiryReferenceId,

            @NotNull(message = "Consultation type is required")
            ConsultationType consultationType,

            @NotNull(message = "Appointment start time is required")
            LocalDateTime startTime
    ) {}

    public record AppointmentManagementResponse(
            String appointmentReferenceId,
            String enquiryReferenceId,
            String customerName,
            String currentArea,
            TransactionType transactionType,
            PropertyType propertyType,
            String propertySubtype,
            String budgetPreference,
            List<String> preferredLocations,
            String customLocation,
            ConsultationType consultationType,
            LocalDateTime startTime,
            LocalDateTime endTime,
            AppointmentStatus status,
            boolean feedbackEligible,
            boolean feedbackSubmitted,
            String feedbackToken,
            Map<String, String> businessContact
    ) {}

    public record AppointmentRescheduleRequest(
            @NotBlank(message = "Management token is required")
            String token,

            @NotNull(message = "New start time is required")
            LocalDateTime newStartTime,

            ConsultationType consultationType
    ) {}

    public record AppointmentTokenRequest(
            @NotBlank(message = "Management token is required")
            String token,
            @Size(max = 500)
            String reason
    ) {}

    public record FeedbackContextResponse(
            String appointmentReferenceId,
            String customerName,
            ConsultationType consultationType,
            LocalDateTime appointmentTime,
            boolean eligible,
            boolean alreadySubmitted
    ) {}

    public record FeedbackSubmissionRequest(
            @NotBlank(message = "Feedback token is required")
            String token,

            @Min(value = 1, message = "Rating must be between 1 and 5")
            @Max(value = 5, message = "Rating must be between 1 and 5")
            int rating,

            @NotBlank(message = "Please share your consultation experience")
            @Size(max = 500)
            String consultationExperience,

            @Size(max = 2000)
            String comments,

            @NotNull(message = "Recommendation choice is required")
            RecommendationType recommendation,

            boolean publicationConsent
    ) {}

    public record FeedbackSubmissionResponse(
            boolean success,
            String message,
            boolean publicationConsent
    ) {}
}
