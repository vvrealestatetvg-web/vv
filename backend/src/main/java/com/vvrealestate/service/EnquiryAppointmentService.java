package com.vvrealestate.service;

import com.vvrealestate.dto.PublicDtos.*;
import com.vvrealestate.entity.*;
import com.vvrealestate.entity.DomainEnums.*;
import com.vvrealestate.exception.ApiException;
import com.vvrealestate.repository.*;
import com.vvrealestate.util.SecurityAndIdUtil;
import com.vvrealestate.util.TimeZoneConstants;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.*;

@Service
public class EnquiryAppointmentService {

    private static final Logger log = LoggerFactory.getLogger(EnquiryAppointmentService.class);

    private final CustomerRepository customerRepository;
    private final EnquiryRepository enquiryRepository;
    private final LocationRepository locationRepository;
    private final AppointmentRepository appointmentRepository;
    private final FeedbackRepository feedbackRepository;
    private final SchedulingService schedulingService;
    private final PublicCatalogService catalogService;

    public EnquiryAppointmentService(
            CustomerRepository customerRepository,
            EnquiryRepository enquiryRepository,
            LocationRepository locationRepository,
            AppointmentRepository appointmentRepository,
            FeedbackRepository feedbackRepository,
            SchedulingService schedulingService,
            PublicCatalogService catalogService) {
        this.customerRepository = customerRepository;
        this.enquiryRepository = enquiryRepository;
        this.locationRepository = locationRepository;
        this.appointmentRepository = appointmentRepository;
        this.feedbackRepository = feedbackRepository;
        this.schedulingService = schedulingService;
        this.catalogService = catalogService;
    }

    @Transactional
    public EnquirySubmissionResponse submitEnquiry(EnquiryRequest req) {
        if (req.website() != null && !req.website().isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "SPAM_DETECTED", "Submission rejected");
        }

        String normalizedMobile = SecurityAndIdUtil.normalizeIndianMobile(req.mobileNumber());
        LocalDateTime nowIst = LocalDateTime.now(TimeZoneConstants.IST);

        Customer customer = customerRepository.findByMobileNumber(normalizedMobile)
                .orElseGet(Customer::new);
        customer.setFullName(req.fullName().trim());
        customer.setMobileNumber(normalizedMobile);
        customer.setEmail(req.email() != null && !req.email().isBlank() ? req.email().trim() : null);
        customer.setCurrentArea(req.currentArea().trim());
        customer.setPreferredLanguage(req.preferredLanguage());
        customer.setConsentTimestamp(nowIst);
        customer = customerRepository.save(customer);

        Enquiry enquiry = new Enquiry();
        enquiry.setReferenceId(SecurityAndIdUtil.generateReferenceId("VVR-ENQ"));
        enquiry.setCustomer(customer);
        enquiry.setEnquiryType(req.enquiryType());
        enquiry.setTransactionType(req.transactionType());
        enquiry.setPropertyType(req.propertyType());
        enquiry.setPropertySubtype(trimOrNull(req.propertySubtype()));
        enquiry.setPreferredLandArea(trimOrNull(req.preferredLandArea()));
        enquiry.setLandAreaUnit(trimOrNull(req.landAreaUnit()));
        enquiry.setBudgetMin(req.budgetMin());
        enquiry.setBudgetMax(req.budgetMax());
        enquiry.setBudgetPreference(trimOrNull(req.budgetPreference()));
        enquiry.setLeaseDuration(trimOrNull(req.leaseDuration()));
        enquiry.setCustomLocation(trimOrNull(req.customLocation()));
        enquiry.setAdditionalRequirements(trimOrNull(req.additionalRequirements()));

        if (req.locationIds() != null && !req.locationIds().isEmpty()) {
            List<Location> foundLocations = locationRepository.findAllById(req.locationIds());
            enquiry.setPreferredLocations(new LinkedHashSet<>(foundLocations));
        }

        boolean hasAppointment = req.appointmentStartTime() != null && req.consultationType() != null;
        enquiry.setStatus(hasAppointment ? EnquiryStatus.CONSULTATION_SCHEDULED : EnquiryStatus.NEW);
        enquiry = enquiryRepository.save(enquiry);

        String appointmentRef = null;
        String managementToken = null;
        LocalDateTime startTime = null;
        LocalDateTime endTime = null;
        String finalStatus = enquiry.getStatus().name();

        if (hasAppointment) {
            SchedulingService.ReservationResult slot = schedulingService.validateAndLockSlot(req.appointmentStartTime(), null);
            Appointment appointment = new Appointment();
            appointment.setReferenceId(SecurityAndIdUtil.generateReferenceId("VVR-APT"));
            appointment.setManagementToken(SecurityAndIdUtil.generateSecureToken());
            appointment.setEnquiry(enquiry);
            appointment.setCustomer(customer);
            appointment.setConsultationType(req.consultationType());
            appointment.setStartTime(slot.startTime());
            appointment.setEndTime(slot.endTime());
            appointment.setActiveSlotKey(slot.activeSlotKey());
            appointment.setStatus(AppointmentStatus.PENDING);
            appointment = appointmentRepository.save(appointment);

            appointmentRef = appointment.getReferenceId();
            managementToken = appointment.getManagementToken();
            startTime = appointment.getStartTime();
            endTime = appointment.getEndTime();
            finalStatus = appointment.getStatus().name();
        }

        log.info("Submitted enquiry {} for mobile {}", enquiry.getReferenceId(), SecurityAndIdUtil.maskMobile(normalizedMobile));

        return new EnquirySubmissionResponse(
                enquiry.getReferenceId(),
                appointmentRef,
                managementToken,
                finalStatus,
                req.consultationType(),
                startTime,
                endTime,
                hasAppointment
                        ? "Consultation request submitted and is pending confirmation."
                        : "Enquiry submitted successfully. Our team will contact you shortly."
        );
    }

    @Transactional
    public EnquirySubmissionResponse bookAppointmentForEnquiry(AppointmentBookingRequest req) {
        Enquiry enquiry = enquiryRepository.findByReferenceId(req.enquiryReferenceId().trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "ENQUIRY_NOT_FOUND", "Enquiry reference not found"));

        if (appointmentRepository.findByEnquiryId(enquiry.getId()).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "APPOINTMENT_EXISTS", "An appointment already exists for this enquiry");
        }

        SchedulingService.ReservationResult slot = schedulingService.validateAndLockSlot(req.startTime(), null);

        Appointment appointment = new Appointment();
        appointment.setReferenceId(SecurityAndIdUtil.generateReferenceId("VVR-APT"));
        appointment.setManagementToken(SecurityAndIdUtil.generateSecureToken());
        appointment.setEnquiry(enquiry);
        appointment.setCustomer(enquiry.getCustomer());
        appointment.setConsultationType(req.consultationType());
        appointment.setStartTime(slot.startTime());
        appointment.setEndTime(slot.endTime());
        appointment.setActiveSlotKey(slot.activeSlotKey());
        appointment.setStatus(AppointmentStatus.PENDING);
        appointment = appointmentRepository.save(appointment);

        enquiry.setStatus(EnquiryStatus.CONSULTATION_SCHEDULED);
        enquiryRepository.save(enquiry);

        return new EnquirySubmissionResponse(
                enquiry.getReferenceId(),
                appointment.getReferenceId(),
                appointment.getManagementToken(),
                appointment.getStatus().name(),
                appointment.getConsultationType(),
                appointment.getStartTime(),
                appointment.getEndTime(),
                "Appointment scheduled and is pending confirmation."
        );
    }

    @Transactional(readOnly = true)
    public AppointmentManagementResponse getAppointmentByToken(String token) {
        Appointment appointment = findByValidToken(token);
        return toManagementResponse(appointment);
    }

    @Transactional
    public AppointmentManagementResponse rescheduleByToken(AppointmentRescheduleRequest req) {
        Appointment appointment = findByValidToken(req.token());
        if (!SchedulingService.ACTIVE_SLOT_STATUSES.contains(appointment.getStatus())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CANNOT_RESCHEDULE",
                    "Only pending, confirmed, or rescheduled appointments can be rescheduled");
        }

        SchedulingService.ReservationResult slot = schedulingService.validateAndLockSlot(req.newStartTime(), appointment.getId());
        appointment.setStartTime(slot.startTime());
        appointment.setEndTime(slot.endTime());
        appointment.setActiveSlotKey(slot.activeSlotKey());
        if (req.consultationType() != null) {
            appointment.setConsultationType(req.consultationType());
        }
        appointment.setStatus(AppointmentStatus.RESCHEDULED);
        appointment = appointmentRepository.save(appointment);

        log.info("Customer rescheduled appointment {}", appointment.getReferenceId());
        return toManagementResponse(appointment);
    }

    @Transactional
    public AppointmentManagementResponse cancelByToken(AppointmentTokenRequest req) {
        Appointment appointment = findByValidToken(req.token());
        if (appointment.getStatus() == AppointmentStatus.COMPLETED || appointment.getStatus() == AppointmentStatus.CANCELLED) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CANNOT_CANCEL", "This appointment cannot be cancelled");
        }

        appointment.setStatus(AppointmentStatus.CANCELLED);
        appointment.setActiveSlotKey(null);
        if (req.reason() != null && !req.reason().isBlank()) {
            String note = appointment.getInternalNotes() == null ? "" : appointment.getInternalNotes() + "\n";
            appointment.setInternalNotes(note + "[Customer cancellation note]: " + req.reason().trim());
        }
        appointment = appointmentRepository.save(appointment);

        log.info("Customer cancelled appointment {}", appointment.getReferenceId());
        return toManagementResponse(appointment);
    }

    private Appointment findByValidToken(String token) {
        if (token == null || token.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MISSING_TOKEN", "Valid appointment management token is required");
        }
        return appointmentRepository.findByManagementToken(token.trim())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "APPOINTMENT_NOT_FOUND", "Appointment link is invalid or expired"));
    }

    private AppointmentManagementResponse toManagementResponse(Appointment a) {
        Enquiry e = a.getEnquiry();
        Customer c = a.getCustomer();
        BusinessInfoResponse biz = catalogService.getBusinessInfo();

        boolean feedbackSubmitted = feedbackRepository.existsByAppointmentId(a.getId());
        boolean feedbackEligible = a.getStatus() == AppointmentStatus.COMPLETED && !feedbackSubmitted;

        List<String> locations = e.getPreferredLocations().stream()
                .map(Location::getLocationName)
                .toList();

        Map<String, String> contact = Map.of(
                "businessName", biz.businessName(),
                "contactNumber", biz.contactNumber(),
                "officeAddress", biz.officeAddress(),
                "googleMapsUrl", biz.googleMapsUrl()
        );

        return new AppointmentManagementResponse(
                a.getReferenceId(),
                e.getReferenceId(),
                c.getFullName(),
                c.getCurrentArea(),
                e.getTransactionType(),
                e.getPropertyType(),
                e.getPropertySubtype(),
                e.getBudgetPreference(),
                locations,
                e.getCustomLocation(),
                a.getConsultationType(),
                a.getStartTime(),
                a.getEndTime(),
                a.getStatus(),
                feedbackEligible,
                feedbackSubmitted,
                feedbackEligible ? a.getFeedbackToken() : null,
                contact
        );
    }

    private String trimOrNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
