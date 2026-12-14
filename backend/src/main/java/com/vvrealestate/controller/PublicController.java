package com.vvrealestate.controller;

import com.vvrealestate.dto.PublicDtos.*;
import com.vvrealestate.entity.DomainEnums.TransactionType;
import com.vvrealestate.service.EnquiryAppointmentService;
import com.vvrealestate.service.FeedbackService;
import com.vvrealestate.service.PublicCatalogService;
import com.vvrealestate.service.SchedulingService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final PublicCatalogService catalogService;
    private final SchedulingService schedulingService;
    private final EnquiryAppointmentService enquiryAppointmentService;
    private final FeedbackService feedbackService;

    public PublicController(
            PublicCatalogService catalogService,
            SchedulingService schedulingService,
            EnquiryAppointmentService enquiryAppointmentService,
            FeedbackService feedbackService) {
        this.catalogService = catalogService;
        this.schedulingService = schedulingService;
        this.enquiryAppointmentService = enquiryAppointmentService;
        this.feedbackService = feedbackService;
    }

    @GetMapping("/business-info")
    public BusinessInfoResponse getBusinessInfo() {
        return catalogService.getBusinessInfo();
    }

    @GetMapping("/services")
    public List<ServiceResponse> getServices() {
        return catalogService.getActiveServices();
    }

    @GetMapping("/locations")
    public List<LocationResponse> getLocations() {
        return catalogService.getActiveLocations();
    }

    @GetMapping("/budget-options")
    public List<BudgetOptionResponse> getBudgetOptions(
            @RequestParam(required = false) TransactionType transactionType) {
        return catalogService.getBudgetOptions(transactionType);
    }

    @GetMapping("/available-slots")
    public AvailableSlotsResponse getAvailableSlots(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate date) {
        return schedulingService.getAvailableSlots(date);
    }

    @GetMapping("/testimonials")
    public List<TestimonialResponse> getTestimonials() {
        return catalogService.getApprovedTestimonials();
    }

    @PostMapping("/enquiries")
    public ResponseEntity<EnquirySubmissionResponse> submitEnquiry(@Valid @RequestBody EnquiryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enquiryAppointmentService.submitEnquiry(request));
    }

    @PostMapping("/appointments")
    public ResponseEntity<EnquirySubmissionResponse> bookAppointment(@Valid @RequestBody AppointmentBookingRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(enquiryAppointmentService.bookAppointmentForEnquiry(request));
    }

    @GetMapping("/appointment-management")
    public AppointmentManagementResponse getAppointmentManagement(@RequestParam String token) {
        return enquiryAppointmentService.getAppointmentByToken(token);
    }

    @PostMapping("/appointment-reschedule")
    public AppointmentManagementResponse rescheduleAppointment(@Valid @RequestBody AppointmentRescheduleRequest request) {
        return enquiryAppointmentService.rescheduleByToken(request);
    }

    @PostMapping("/appointment-cancel")
    public AppointmentManagementResponse cancelAppointment(@Valid @RequestBody AppointmentTokenRequest request) {
        return enquiryAppointmentService.cancelByToken(request);
    }

    @GetMapping("/feedback")
    public FeedbackContextResponse getFeedbackContext(@RequestParam String token) {
        return feedbackService.getFeedbackContext(token);
    }

    @PostMapping("/feedback")
    public ResponseEntity<FeedbackSubmissionResponse> submitFeedback(@Valid @RequestBody FeedbackSubmissionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(feedbackService.submitFeedback(request));
    }
}
