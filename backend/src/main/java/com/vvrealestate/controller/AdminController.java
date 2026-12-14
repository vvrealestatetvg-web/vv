package com.vvrealestate.controller;

import com.vvrealestate.dto.AdminDtos.*;
import com.vvrealestate.entity.DomainEnums.AppointmentStatus;
import com.vvrealestate.entity.DomainEnums.ConsultationType;
import com.vvrealestate.entity.DomainEnums.EnquiryStatus;
import com.vvrealestate.security.AdminPrincipal;
import com.vvrealestate.service.AdminManagementService;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminManagementService adminService;

    public AdminController(AdminManagementService adminService) {
        this.adminService = adminService;
    }

    @GetMapping("/dashboard")
    public DashboardStatsResponse getDashboard() {
        return adminService.getDashboardStats();
    }

    @GetMapping("/reports")
    public DashboardStatsResponse getReports() {
        return adminService.getDashboardStats();
    }

    @GetMapping("/customers")
    public Page<CustomerSummaryResponse> listCustomers(
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return adminService.listCustomers(q, page, Math.min(size, 100));
    }

    @DeleteMapping("/customers/{id}")
    public ResponseEntity<Void> deleteCustomer(
            @AuthenticationPrincipal AdminPrincipal principal,
            @PathVariable Long id) {
        adminService.deleteCustomerData(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/enquiries")
    public Page<EnquiryDetailResponse> listEnquiries(
            @RequestParam(required = false) EnquiryStatus status,
            @RequestParam(required = false) String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return adminService.listEnquiries(status, q, page, Math.min(size, 100));
    }

    @PatchMapping("/enquiries/{id}")
    public EnquiryDetailResponse updateEnquiry(
            @AuthenticationPrincipal AdminPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateEnquiryRequest request) {
        return adminService.updateEnquiry(principal.getId(), id, request);
    }

    @GetMapping("/enquiries/export")
    public ResponseEntity<String> exportEnquiriesCsv(@AuthenticationPrincipal AdminPrincipal principal) {
        String csv = adminService.exportEnquiriesCsv(principal.getId());
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=vv-real-estate-enquiries.csv")
                .contentType(MediaType.parseMediaType("text/csv; charset=UTF-8"))
                .body(csv);
    }

    @GetMapping("/follow-ups")
    public List<FollowUpResponse> listFollowUps() {
        return adminService.listFollowUps();
    }

    @PostMapping("/follow-ups")
    public ResponseEntity<FollowUpResponse> createFollowUp(
            @AuthenticationPrincipal AdminPrincipal principal,
            @Valid @RequestBody FollowUpRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(adminService.createFollowUp(principal.getId(), request));
    }

    @PatchMapping("/follow-ups/{id}")
    public FollowUpResponse updateFollowUp(
            @AuthenticationPrincipal AdminPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody FollowUpUpdateRequest request) {
        return adminService.updateFollowUp(principal.getId(), id, request);
    }

    @GetMapping("/appointments")
    public Page<AppointmentDetailResponse> listAppointments(
            @RequestParam(required = false) AppointmentStatus status,
            @RequestParam(required = false) ConsultationType consultationType,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size) {
        return adminService.listAppointments(status, consultationType, fromDate, toDate, page, Math.min(size, 100));
    }

    @PostMapping("/appointments")
    public ResponseEntity<AppointmentDetailResponse> createManualAppointment(
            @AuthenticationPrincipal AdminPrincipal principal,
            @Valid @RequestBody ManualAppointmentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createManualAppointment(principal.getId(), request));
    }

    @PatchMapping("/appointments/{id}")
    public AppointmentDetailResponse updateAppointment(
            @AuthenticationPrincipal AdminPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateAppointmentRequest request) {
        return adminService.updateAppointment(principal.getId(), id, request);
    }

    @GetMapping("/blocked-slots")
    public List<BlockedSlotResponse> listBlockedSlots() {
        return adminService.listBlockedSlots();
    }

    @PostMapping("/blocked-slots")
    public ResponseEntity<BlockedSlotResponse> createBlockedSlot(
            @AuthenticationPrincipal AdminPrincipal principal,
            @Valid @RequestBody BlockedSlotRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(adminService.createBlockedSlot(principal.getId(), request));
    }

    @DeleteMapping("/blocked-slots/{id}")
    public ResponseEntity<Void> deleteBlockedSlot(
            @AuthenticationPrincipal AdminPrincipal principal,
            @PathVariable Long id) {
        adminService.deleteBlockedSlot(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/feedback")
    public List<AdminFeedbackResponse> listFeedback() {
        return adminService.listAllFeedback();
    }

    @PatchMapping("/feedback/{id}")
    public AdminFeedbackResponse updateFeedback(
            @AuthenticationPrincipal AdminPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody UpdateFeedbackRequest request) {
        return adminService.updateFeedbackPublication(principal.getId(), id, request);
    }

    @GetMapping("/settings")
    public AdminSettingsResponse getSettings() {
        return adminService.getAdminSettings();
    }

    @PutMapping("/settings")
    public AdminSettingsResponse updateSettings(
            @AuthenticationPrincipal AdminPrincipal principal,
            @Valid @RequestBody UpdateSettingsRequest request) {
        return adminService.updateSettings(principal.getId(), request);
    }

    @PostMapping("/settings/office-photo")
    public Map<String, String> uploadOfficePhoto(
            @AuthenticationPrincipal AdminPrincipal principal,
            @RequestParam("file") MultipartFile file) {
        String url = adminService.uploadOfficePhoto(principal.getId(), file);
        return Map.of("officePhotoUrl", url);
    }

    @PostMapping("/retention/purge")
    public Map<String, Integer> purgeExpiredData(@AuthenticationPrincipal AdminPrincipal principal) {
        int count = adminService.purgeExpiredData(principal.getId());
        return Map.of("purgedCount", count);
    }

    @GetMapping("/audit-logs")
    public Page<AuditLogResponse> listAuditLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "30") int size) {
        return adminService.listAuditLogs(page, Math.min(size, 100));
    }
}
