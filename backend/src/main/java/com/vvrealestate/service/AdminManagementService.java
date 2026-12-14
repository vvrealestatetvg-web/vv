package com.vvrealestate.service;

import com.vvrealestate.dto.AdminDtos.*;
import com.vvrealestate.entity.*;
import com.vvrealestate.entity.DomainEnums.*;
import com.vvrealestate.exception.ApiException;
import com.vvrealestate.repository.*;
import com.vvrealestate.util.SecurityAndIdUtil;
import com.vvrealestate.util.TimeZoneConstants;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class AdminManagementService {

    private static final DateTimeFormatter MONTH_FMT = DateTimeFormatter.ofPattern("yyyy-MM");

    private final CustomerRepository customerRepository;
    private final EnquiryRepository enquiryRepository;
    private final AppointmentRepository appointmentRepository;
    private final FeedbackRepository feedbackRepository;
    private final FollowUpRepository followUpRepository;
    private final BlockedSlotRepository blockedSlotRepository;
    private final BusinessSettingRepository settingRepository;
    private final BusinessHoursRepository hoursRepository;
    private final LocationRepository locationRepository;
    private final BudgetOptionRepository budgetOptionRepository;
    private final ServiceRepository serviceRepository;
    private final AuditLogRepository auditLogRepository;
    private final SchedulingService schedulingService;
    private final AuditLogService auditLogService;
    private final String publicBaseUrl;
    private final String uploadDir;

    public AdminManagementService(
            CustomerRepository customerRepository,
            EnquiryRepository enquiryRepository,
            AppointmentRepository appointmentRepository,
            FeedbackRepository feedbackRepository,
            FollowUpRepository followUpRepository,
            BlockedSlotRepository blockedSlotRepository,
            BusinessSettingRepository settingRepository,
            BusinessHoursRepository hoursRepository,
            LocationRepository locationRepository,
            BudgetOptionRepository budgetOptionRepository,
            ServiceRepository serviceRepository,
            AuditLogRepository auditLogRepository,
            SchedulingService schedulingService,
            AuditLogService auditLogService,
            @Value("${app.public-base-url:http://localhost:5173}") String publicBaseUrl,
            @Value("${app.upload-dir:./uploads}") String uploadDir) {
        this.customerRepository = customerRepository;
        this.enquiryRepository = enquiryRepository;
        this.appointmentRepository = appointmentRepository;
        this.feedbackRepository = feedbackRepository;
        this.followUpRepository = followUpRepository;
        this.blockedSlotRepository = blockedSlotRepository;
        this.settingRepository = settingRepository;
        this.hoursRepository = hoursRepository;
        this.locationRepository = locationRepository;
        this.budgetOptionRepository = budgetOptionRepository;
        this.serviceRepository = serviceRepository;
        this.auditLogRepository = auditLogRepository;
        this.schedulingService = schedulingService;
        this.auditLogService = auditLogService;
        this.publicBaseUrl = publicBaseUrl.replaceAll("/+$", "");
        this.uploadDir = uploadDir;
    }

    @Transactional(readOnly = true)
    public DashboardStatsResponse getDashboardStats() {
        List<Enquiry> enquiries = enquiryRepository.findAllWithDetails();
        List<Appointment> appointments = appointmentRepository.findAll();

        LocalDate today = LocalDate.now(TimeZoneConstants.IST);
        LocalDateTime dayStart = today.atStartOfDay();
        LocalDateTime dayEnd = today.atTime(LocalTime.MAX);

        long totalEnquiries = enquiries.size();
        long newEnquiries = enquiries.stream().filter(e -> e.getStatus() == EnquiryStatus.NEW).count();
        long pendingAppointments = appointments.stream().filter(a -> a.getStatus() == AppointmentStatus.PENDING).count();
        long confirmedAppointments = appointments.stream().filter(a -> a.getStatus() == AppointmentStatus.CONFIRMED).count();
        long todaysAppointments = appointments.stream()
                .filter(a -> !a.getStartTime().isBefore(dayStart) && !a.getStartTime().isAfter(dayEnd)
                        && SchedulingService.ACTIVE_SLOT_STATUSES.contains(a.getStatus()))
                .count();
        long completedConsultations = appointments.stream().filter(a -> a.getStatus() == AppointmentStatus.COMPLETED).count();
        long phoneConsultations = appointments.stream().filter(a -> a.getConsultationType() == ConsultationType.PHONE).count();
        long inPersonConsultations = appointments.stream().filter(a -> a.getConsultationType() == ConsultationType.IN_PERSON).count();

        Double avgRating = feedbackRepository.findAverageRating();
        long totalFeedback = feedbackRepository.count();

        Map<String, Long> monthlyMap = new TreeMap<>();
        for (Enquiry e : enquiries) {
            String key = e.getCreatedAt().format(MONTH_FMT);
            monthlyMap.merge(key, 1L, Long::sum);
        }
        List<ChartPoint> monthlyEnquiries = monthlyMap.entrySet().stream()
                .map(en -> new ChartPoint(en.getKey(), en.getValue())).toList();

        List<ChartPoint> propertyTypes = enquiries.stream()
                .collect(Collectors.groupingBy(e -> e.getPropertyType().name(), Collectors.counting()))
                .entrySet().stream()
                .map(en -> new ChartPoint(en.getKey(), en.getValue())).toList();

        Map<String, Long> locCounts = new LinkedHashMap<>();
        for (Enquiry e : enquiries) {
            for (Location loc : e.getPreferredLocations()) {
                locCounts.merge(loc.getLocationName(), 1L, Long::sum);
            }
            if (e.getCustomLocation() != null && !e.getCustomLocation().isBlank()) {
                locCounts.merge("Custom: " + e.getCustomLocation(), 1L, Long::sum);
            }
        }
        List<ChartPoint> locationPrefs = locCounts.entrySet().stream()
                .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
                .limit(10)
                .map(en -> new ChartPoint(en.getKey(), en.getValue())).toList();

        List<ChartPoint> budgetDist = enquiries.stream()
                .map(e -> e.getBudgetPreference() != null && !e.getBudgetPreference().isBlank()
                        ? e.getBudgetPreference() : "Not Specified")
                .collect(Collectors.groupingBy(b -> b, Collectors.counting()))
                .entrySet().stream()
                .map(en -> new ChartPoint(en.getKey(), en.getValue())).toList();

        List<ChartPoint> outcomes = appointments.stream()
                .collect(Collectors.groupingBy(a -> a.getStatus().name(), Collectors.counting()))
                .entrySet().stream()
                .map(en -> new ChartPoint(en.getKey(), en.getValue())).toList();

        return new DashboardStatsResponse(
                totalEnquiries, newEnquiries, pendingAppointments, confirmedAppointments,
                todaysAppointments, completedConsultations, phoneConsultations, inPersonConsultations,
                avgRating != null ? Math.round(avgRating * 10.0) / 10.0 : null,
                totalFeedback,
                monthlyEnquiries, propertyTypes, locationPrefs, budgetDist, outcomes
        );
    }

    @Transactional(readOnly = true)
    public Page<CustomerSummaryResponse> listCustomers(String q, int page, int size) {
        String query = (q == null || q.isBlank()) ? null : q.trim();
        Page<Customer> customers = customerRepository.searchCustomers(query,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        List<Enquiry> allEnquiries = enquiryRepository.findAll();
        List<Appointment> allAppointments = appointmentRepository.findAll();

        Map<Long, Long> enqCount = allEnquiries.stream()
                .collect(Collectors.groupingBy(e -> e.getCustomer().getId(), Collectors.counting()));
        Map<Long, Long> aptCount = allAppointments.stream()
                .collect(Collectors.groupingBy(a -> a.getCustomer().getId(), Collectors.counting()));

        return customers.map(c -> new CustomerSummaryResponse(
                c.getId(), c.getFullName(), c.getMobileNumber(), c.getEmail(),
                c.getCurrentArea(), c.getPreferredLanguage(), c.getConsentTimestamp(), c.getCreatedAt(),
                enqCount.getOrDefault(c.getId(), 0L), aptCount.getOrDefault(c.getId(), 0L)
        ));
    }

    @Transactional
    public void deleteCustomerData(Long adminId, Long customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Customer not found"));
        customerRepository.delete(customer);
        auditLogService.log(adminId, "DELETE_CUSTOMER_DATA", "CUSTOMER", String.valueOf(customerId), "Privacy deletion request");
    }

    @Transactional(readOnly = true)
    public Page<EnquiryDetailResponse> listEnquiries(EnquiryStatus status, String q, int page, int size) {
        String query = (q == null || q.isBlank()) ? null : q.trim();
        Page<Enquiry> result = enquiryRepository.findFiltered(status, query,
                PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt")));
        return result.map(this::toEnquiryDetail);
    }

    @Transactional
    public EnquiryDetailResponse updateEnquiry(Long adminId, Long id, UpdateEnquiryRequest req) {
        Enquiry e = enquiryRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Enquiry not found"));
        if (req.status() != null) {
            e.setStatus(req.status());
        }
        if (req.internalNotes() != null) {
            e.setInternalNotes(req.internalNotes().trim());
        }
        e = enquiryRepository.save(e);
        auditLogService.log(adminId, "UPDATE_ENQUIRY", "ENQUIRY", e.getReferenceId(), "Status=" + e.getStatus());
        return toEnquiryDetail(e);
    }

    @Transactional(readOnly = true)
    public String exportEnquiriesCsv(Long adminId) {
        List<Enquiry> list = enquiryRepository.findAllWithDetails();
        StringBuilder sb = new StringBuilder();
        sb.append("Reference ID,Date,Customer Name,Mobile Number,Current Area,Language,Enquiry Type,Transaction,Property Type,Subtype,Land Area,Budget,Locations,Custom Location,Status\n");
        for (Enquiry e : list) {
            String locs = e.getPreferredLocations().stream().map(Location::getLocationName).collect(Collectors.joining("; "));
            sb.append(csvCell(e.getReferenceId())).append(',')
              .append(csvCell(e.getCreatedAt().toString())).append(',')
              .append(csvCell(e.getCustomer().getFullName())).append(',')
              .append(csvCell(e.getCustomer().getMobileNumber())).append(',')
              .append(csvCell(e.getCustomer().getCurrentArea())).append(',')
              .append(csvCell(e.getCustomer().getPreferredLanguage())).append(',')
              .append(csvCell(e.getEnquiryType().name())).append(',')
              .append(csvCell(e.getTransactionType().name())).append(',')
              .append(csvCell(e.getPropertyType().name())).append(',')
              .append(csvCell(e.getPropertySubtype())).append(',')
              .append(csvCell(e.getPreferredLandArea() != null ? e.getPreferredLandArea() + " " + Objects.toString(e.getLandAreaUnit(), "") : "")).append(',')
              .append(csvCell(e.getBudgetPreference())).append(',')
              .append(csvCell(locs)).append(',')
              .append(csvCell(e.getCustomLocation())).append(',')
              .append(csvCell(e.getStatus().name())).append('\n');
        }
        auditLogService.log(adminId, "EXPORT_ENQUIRIES_CSV", "ENQUIRY", "ALL", "Exported " + list.size() + " enquiries");
        return sb.toString();
    }

    @Transactional
    public FollowUpResponse createFollowUp(Long adminId, FollowUpRequest req) {
        Enquiry enquiry = enquiryRepository.findById(req.enquiryId())
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Enquiry not found"));
        FollowUp f = new FollowUp();
        f.setEnquiry(enquiry);
        f.setFollowUpDate(req.followUpDate());
        f.setNotes(req.notes());
        f.setStatus(req.status() != null ? req.status() : FollowUpStatus.PENDING);
        f = followUpRepository.save(f);
        auditLogService.log(adminId, "CREATE_FOLLOW_UP", "FOLLOW_UP", String.valueOf(f.getId()), enquiry.getReferenceId());
        return toFollowUpResponse(f);
    }

    @Transactional
    public FollowUpResponse updateFollowUp(Long adminId, Long id, FollowUpUpdateRequest req) {
        FollowUp f = followUpRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Follow-up not found"));
        if (req.followUpDate() != null) f.setFollowUpDate(req.followUpDate());
        if (req.notes() != null) f.setNotes(req.notes());
        if (req.status() != null) f.setStatus(req.status());
        f = followUpRepository.save(f);
        auditLogService.log(adminId, "UPDATE_FOLLOW_UP", "FOLLOW_UP", String.valueOf(f.getId()), "Status=" + f.getStatus());
        return toFollowUpResponse(f);
    }

    @Transactional(readOnly = true)
    public List<FollowUpResponse> listFollowUps() {
        return followUpRepository.findAllWithDetails().stream().map(this::toFollowUpResponse).toList();
    }

    @Transactional(readOnly = true)
    public Page<AppointmentDetailResponse> listAppointments(
            AppointmentStatus status, ConsultationType consultationType,
            LocalDate fromDate, LocalDate toDate, int page, int size) {
        LocalDateTime fromDt = fromDate != null ? fromDate.atStartOfDay() : null;
        LocalDateTime toDt = toDate != null ? toDate.atTime(LocalTime.MAX) : null;
        return appointmentRepository.findFiltered(status, consultationType, fromDt, toDt,
                        PageRequest.of(page, size, Sort.by(Sort.Direction.ASC, "startTime")))
                .map(this::toAppointmentDetail);
    }

    @Transactional
    public AppointmentDetailResponse updateAppointment(Long adminId, Long id, UpdateAppointmentRequest req) {
        Appointment a = appointmentRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Appointment not found"));

        if (req.startTime() != null && !req.startTime().equals(a.getStartTime())) {
            SchedulingService.ReservationResult slot = schedulingService.validateAndLockSlot(req.startTime(), a.getId());
            a.setStartTime(slot.startTime());
            a.setEndTime(slot.endTime());
            a.setActiveSlotKey(slot.activeSlotKey());
            if (req.status() == null) {
                a.setStatus(AppointmentStatus.RESCHEDULED);
            }
        }
        if (req.consultationType() != null) {
            a.setConsultationType(req.consultationType());
        }
        if (req.status() != null) {
            a.setStatus(req.status());
            if (req.status() == AppointmentStatus.CANCELLED || req.status() == AppointmentStatus.COMPLETED || req.status() == AppointmentStatus.NO_SHOW) {
                a.setActiveSlotKey(null);
            } else if (a.getActiveSlotKey() == null) {
                SchedulingService.ReservationResult slot = schedulingService.validateAndLockSlot(a.getStartTime(), a.getId());
                a.setActiveSlotKey(slot.activeSlotKey());
            }
            if (req.status() == AppointmentStatus.COMPLETED && a.getFeedbackToken() == null) {
                a.setFeedbackToken(SecurityAndIdUtil.generateSecureToken());
                a.getEnquiry().setStatus(EnquiryStatus.COMPLETED);
                enquiryRepository.save(a.getEnquiry());
            }
        }
        if (req.internalNotes() != null) {
            a.setInternalNotes(req.internalNotes().trim());
        }

        a = appointmentRepository.save(a);
        auditLogService.log(adminId, "UPDATE_APPOINTMENT", "APPOINTMENT", a.getReferenceId(), "Status=" + a.getStatus());
        return toAppointmentDetail(a);
    }

    @Transactional
    public AppointmentDetailResponse createManualAppointment(Long adminId, ManualAppointmentRequest req) {
        String normalizedMobile = SecurityAndIdUtil.normalizeIndianMobile(req.mobileNumber());
        LocalDateTime nowIst = LocalDateTime.now(TimeZoneConstants.IST);

        Customer customer = customerRepository.findByMobileNumber(normalizedMobile)
                .orElseGet(Customer::new);
        customer.setFullName(req.fullName().trim());
        customer.setMobileNumber(normalizedMobile);
        customer.setCurrentArea(req.currentArea().trim());
        customer.setPreferredLanguage(req.preferredLanguage() != null ? req.preferredLanguage() : "en");
        customer.setConsentTimestamp(nowIst);
        customer = customerRepository.save(customer);

        Enquiry enquiry = new Enquiry();
        enquiry.setReferenceId(SecurityAndIdUtil.generateReferenceId("VVR-ENQ"));
        enquiry.setCustomer(customer);
        enquiry.setEnquiryType(EnquiryType.CONSULTATION);
        enquiry.setTransactionType(req.transactionType());
        enquiry.setPropertyType(req.propertyType());
        enquiry.setPropertySubtype(req.propertySubtype());
        enquiry.setBudgetPreference(req.budgetPreference());
        enquiry.setStatus(EnquiryStatus.CONSULTATION_SCHEDULED);
        enquiry = enquiryRepository.save(enquiry);

        SchedulingService.ReservationResult slot = schedulingService.validateAndLockSlot(req.startTime(), null);

        Appointment appointment = new Appointment();
        appointment.setReferenceId(SecurityAndIdUtil.generateReferenceId("VVR-APT"));
        appointment.setManagementToken(SecurityAndIdUtil.generateSecureToken());
        appointment.setEnquiry(enquiry);
        appointment.setCustomer(customer);
        appointment.setConsultationType(req.consultationType());
        appointment.setStartTime(slot.startTime());
        appointment.setEndTime(slot.endTime());
        appointment.setActiveSlotKey(slot.activeSlotKey());
        appointment.setStatus(AppointmentStatus.CONFIRMED);
        appointment.setInternalNotes(req.internalNotes());
        appointment = appointmentRepository.save(appointment);

        auditLogService.log(adminId, "CREATE_MANUAL_APPOINTMENT", "APPOINTMENT", appointment.getReferenceId(),
                "Start=" + appointment.getStartTime());
        return toAppointmentDetail(appointment);
    }

    @Transactional(readOnly = true)
    public List<BlockedSlotResponse> listBlockedSlots() {
        return blockedSlotRepository.findAllByOrderByStartTimeAsc().stream()
                .map(b -> new BlockedSlotResponse(b.getId(), b.getStartTime(), b.getEndTime(), b.getReason()))
                .toList();
    }

    @Transactional
    public BlockedSlotResponse createBlockedSlot(Long adminId, BlockedSlotRequest req) {
        if (!req.endTime().isAfter(req.startTime())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_RANGE", "End time must be after start time");
        }
        BlockedSlot slot = new BlockedSlot();
        slot.setStartTime(req.startTime());
        slot.setEndTime(req.endTime());
        slot.setReason(req.reason());
        slot = blockedSlotRepository.save(slot);
        auditLogService.log(adminId, "CREATE_BLOCKED_SLOT", "BLOCKED_SLOT", String.valueOf(slot.getId()), req.reason());
        return new BlockedSlotResponse(slot.getId(), slot.getStartTime(), slot.getEndTime(), slot.getReason());
    }

    @Transactional
    public void deleteBlockedSlot(Long adminId, Long id) {
        blockedSlotRepository.deleteById(id);
        auditLogService.log(adminId, "DELETE_BLOCKED_SLOT", "BLOCKED_SLOT", String.valueOf(id), null);
    }

    @Transactional(readOnly = true)
    public List<AdminFeedbackResponse> listAllFeedback() {
        return feedbackRepository.findAllWithDetails().stream()
                .map(f -> new AdminFeedbackResponse(
                        f.getId(),
                        f.getAppointment().getId(),
                        f.getAppointment().getReferenceId(),
                        f.getCustomer().getFullName(),
                        f.getCustomer().getCurrentArea(),
                        f.getRating(),
                        f.getConsultationExperience(),
                        f.getComments(),
                        f.getRecommendation(),
                        f.isPublicationConsent(),
                        f.getPublicationStatus(),
                        f.getCreatedAt()
                )).toList();
    }

    @Transactional
    public AdminFeedbackResponse updateFeedbackPublication(Long adminId, Long id, UpdateFeedbackRequest req) {
        Feedback f = feedbackRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "NOT_FOUND", "Feedback not found"));
        if (req.publicationStatus() == PublicationStatus.APPROVED && !f.isPublicationConsent()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "NO_PUBLICATION_CONSENT",
                    "Cannot publish feedback without the customer's publication consent");
        }
        f.setPublicationStatus(req.publicationStatus());
        f = feedbackRepository.save(f);
        auditLogService.log(adminId, "MODERATE_FEEDBACK", "FEEDBACK", String.valueOf(f.getId()),
                "PublicationStatus=" + f.getPublicationStatus());

        return new AdminFeedbackResponse(
                f.getId(), f.getAppointment().getId(), f.getAppointment().getReferenceId(),
                f.getCustomer().getFullName(), f.getCustomer().getCurrentArea(), f.getRating(),
                f.getConsultationExperience(), f.getComments(), f.getRecommendation(),
                f.isPublicationConsent(), f.getPublicationStatus(), f.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public AdminSettingsResponse getAdminSettings() {
        Map<String, String> settingsMap = settingRepository.findAll().stream()
                .collect(Collectors.toMap(BusinessSetting::getSettingKey, BusinessSetting::getSettingValue, (a, b) -> b, TreeMap::new));

        List<BusinessHoursUpdateDto> hours = hoursRepository.findAllByOrderByDayOfWeekAsc().stream()
                .map(h -> new BusinessHoursUpdateDto(h.getDayOfWeek(), h.getOpeningTime().toString().substring(0, 5),
                        h.getClosingTime().toString().substring(0, 5), h.isActive()))
                .toList();

        List<LocationUpdateDto> locations = locationRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(l -> new LocationUpdateDto(l.getId(), l.getLocationName(), l.getTamilName(), l.getDisplayOrder(), l.isActive()))
                .toList();

        List<BudgetOptionUpdateDto> budgets = budgetOptionRepository.findAllByOrderByTransactionTypeAscDisplayOrderAsc().stream()
                .map(b -> new BudgetOptionUpdateDto(b.getId(), b.getTransactionType(), b.getMinimumAmount(),
                        b.getMaximumAmount(), b.getLabel(), b.getTamilLabel(), b.getDisplayOrder(), b.isActive()))
                .toList();

        List<ServiceUpdateDto> services = serviceRepository.findAllByOrderByDisplayOrderAsc().stream()
                .map(s -> new ServiceUpdateDto(s.getId(), s.getSlug(), s.getServiceName(), s.getTamilName(),
                        s.getDescription(), s.getTamilDescription(), s.getCategory(), s.getExternalUrl(),
                        s.getDisplayOrder(), s.isActive()))
                .toList();

        return new AdminSettingsResponse(settingsMap, hours, locations, budgets, services);
    }

    @Transactional
    public AdminSettingsResponse updateSettings(Long adminId, UpdateSettingsRequest req) {
        if (req.settings() != null) {
            for (Map.Entry<String, String> entry : req.settings().entrySet()) {
                BusinessSetting bs = settingRepository.findBySettingKey(entry.getKey())
                        .orElseGet(() -> {
                            BusinessSetting n = new BusinessSetting();
                            n.setSettingKey(entry.getKey());
                            return n;
                        });
                bs.setSettingValue(entry.getValue());
                settingRepository.save(bs);
            }
        }
        if (req.workingHours() != null) {
            for (BusinessHoursUpdateDto dto : req.workingHours()) {
                BusinessHours bh = hoursRepository.findByDayOfWeek(dto.dayOfWeek())
                        .orElseGet(() -> {
                            BusinessHours n = new BusinessHours();
                            n.setDayOfWeek(dto.dayOfWeek());
                            return n;
                        });
                LocalTime open = LocalTime.parse(dto.openingTime());
                LocalTime close = LocalTime.parse(dto.closingTime());
                if (!close.isAfter(open)) {
                    throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_HOURS", "Closing time must be after opening time");
                }
                bh.setOpeningTime(open);
                bh.setClosingTime(close);
                bh.setActive(dto.active());
                hoursRepository.save(bh);
            }
        }
        if (req.locations() != null) {
            for (LocationUpdateDto dto : req.locations()) {
                Location loc = (dto.id() != null)
                        ? locationRepository.findById(dto.id()).orElseGet(Location::new)
                        : new Location();
                loc.setLocationName(dto.locationName().trim());
                loc.setTamilName(dto.tamilName().trim());
                loc.setDisplayOrder(dto.displayOrder());
                loc.setActive(dto.active());
                locationRepository.save(loc);
            }
        }
        if (req.budgetOptions() != null) {
            for (BudgetOptionUpdateDto dto : req.budgetOptions()) {
                BudgetOption bo = (dto.id() != null)
                        ? budgetOptionRepository.findById(dto.id()).orElseGet(BudgetOption::new)
                        : new BudgetOption();
                bo.setTransactionType(dto.transactionType());
                bo.setMinimumAmount(dto.minimumAmount());
                bo.setMaximumAmount(dto.maximumAmount());
                bo.setLabel(dto.label().trim());
                bo.setTamilLabel(dto.tamilLabel().trim());
                bo.setDisplayOrder(dto.displayOrder());
                bo.setActive(dto.active());
                budgetOptionRepository.save(bo);
            }
        }
        if (req.services() != null) {
            for (ServiceUpdateDto dto : req.services()) {
                ServiceEntity se = (dto.id() != null)
                        ? serviceRepository.findById(dto.id()).orElseGet(ServiceEntity::new)
                        : new ServiceEntity();
                se.setSlug(dto.slug().trim());
                se.setServiceName(dto.serviceName().trim());
                se.setTamilName(dto.tamilName().trim());
                se.setDescription(dto.description().trim());
                se.setTamilDescription(dto.tamilDescription().trim());
                se.setCategory(dto.category());
                se.setExternalUrl(dto.externalUrl());
                se.setDisplayOrder(dto.displayOrder());
                se.setActive(dto.active());
                serviceRepository.save(se);
            }
        }

        auditLogService.log(adminId, "UPDATE_SETTINGS", "SETTINGS", "GLOBAL", "Updated business settings");
        return getAdminSettings();
    }

    @Transactional
    public String uploadOfficePhoto(Long adminId, MultipartFile file) {
        if (file.isEmpty() || file.getSize() > 5 * 1024 * 1024) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_FILE", "Please upload an image under 5 MB");
        }
        String original = Objects.requireNonNullElse(file.getOriginalFilename(), "office.jpg").toLowerCase(Locale.ROOT);
        String ext;
        if (original.endsWith(".png")) ext = ".png";
        else if (original.endsWith(".webp")) ext = ".webp";
        else if (original.endsWith(".jpg") || original.endsWith(".jpeg")) ext = ".jpg";
        else throw new ApiException(HttpStatus.BAD_REQUEST, "UNSUPPORTED_FORMAT", "Only JPG, PNG, and WebP images are supported");

        try {
            Path dir = Paths.get(uploadDir).toAbsolutePath().normalize();
            Files.createDirectories(dir);
            String filename = "office-" + System.currentTimeMillis() + ext;
            Path target = dir.resolve(filename);
            file.transferTo(target);

            String url = "/uploads/" + filename;
            BusinessSetting setting = settingRepository.findBySettingKey("office_photo_url")
                    .orElseGet(() -> {
                        BusinessSetting s = new BusinessSetting();
                        s.setSettingKey("office_photo_url");
                        return s;
                    });
            setting.setSettingValue(url);
            settingRepository.save(setting);
            auditLogService.log(adminId, "UPLOAD_OFFICE_PHOTO", "SETTINGS", "office_photo_url", url);
            return url;
        } catch (IOException ex) {
            throw new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "UPLOAD_FAILED", "Could not save office image");
        }
    }

    @Transactional
    public int purgeExpiredData(Long adminId) {
        int days = settingRepository.findBySettingKey("data_retention_days")
                .map(BusinessSetting::getSettingValue)
                .map(val -> {
                    try { return Math.max(30, Integer.parseInt(val)); } catch (NumberFormatException e) { return 730; }
                })
                .orElse(730);
        LocalDateTime cutoff = LocalDateTime.now(TimeZoneConstants.IST).minusDays(days);
        List<Enquiry> expired = enquiryRepository.findByStatusInAndUpdatedAtBefore(
                List.of(EnquiryStatus.COMPLETED, EnquiryStatus.CLOSED), cutoff);
        int count = expired.size();
        enquiryRepository.deleteAll(expired);
        auditLogService.log(adminId, "RETENTION_PURGE", "ENQUIRY", "BATCH", "Purged " + count + " records older than " + days + " days");
        return count;
    }

    @Transactional(readOnly = true)
    public Page<AuditLogResponse> listAuditLogs(int page, int size) {
        return auditLogRepository.findAllByOrderByTimestampDesc(PageRequest.of(page, size))
                .map(l -> new AuditLogResponse(l.getId(), l.getAdminId(), l.getAction(),
                        l.getResourceType(), l.getResourceId(), l.getDetails(), l.getTimestamp()));
    }

    private EnquiryDetailResponse toEnquiryDetail(Enquiry e) {
        Customer c = e.getCustomer();
        List<String> locs = e.getPreferredLocations().stream().map(Location::getLocationName).toList();
        List<FollowUpResponse> followUps = followUpRepository.findByEnquiryIdOrderByFollowUpDateAsc(e.getId())
                .stream().map(this::toFollowUpResponse).toList();

        return new EnquiryDetailResponse(
                e.getId(), e.getReferenceId(), c.getId(), c.getFullName(), c.getMobileNumber(), c.getEmail(),
                c.getCurrentArea(), c.getPreferredLanguage(), e.getEnquiryType(), e.getTransactionType(),
                e.getPropertyType(), e.getPropertySubtype(), e.getPreferredLandArea(), e.getLandAreaUnit(),
                e.getBudgetMin(), e.getBudgetMax(), e.getBudgetPreference(), e.getLeaseDuration(),
                locs, e.getCustomLocation(), e.getAdditionalRequirements(), e.getInternalNotes(),
                e.getStatus(), e.getCreatedAt(), e.getUpdatedAt(), followUps
        );
    }

    private FollowUpResponse toFollowUpResponse(FollowUp f) {
        return new FollowUpResponse(
                f.getId(),
                f.getEnquiry().getId(),
                f.getEnquiry().getReferenceId(),
                f.getEnquiry().getCustomer().getFullName(),
                f.getEnquiry().getCustomer().getMobileNumber(),
                f.getFollowUpDate(),
                f.getNotes(),
                f.getStatus(),
                f.getCreatedAt()
        );
    }

    private AppointmentDetailResponse toAppointmentDetail(Appointment a) {
        Customer c = a.getCustomer();
        Enquiry e = a.getEnquiry();
        boolean fbSubmitted = feedbackRepository.existsByAppointmentId(a.getId());
        String mgmtLink = publicBaseUrl + "/appointment/manage?token=" + a.getManagementToken();
        String fbLink = a.getFeedbackToken() != null ? publicBaseUrl + "/feedback?token=" + a.getFeedbackToken() : null;

        return new AppointmentDetailResponse(
                a.getId(), a.getReferenceId(), e.getReferenceId(), c.getId(), c.getFullName(),
                c.getMobileNumber(), c.getCurrentArea(), c.getPreferredLanguage(),
                e.getTransactionType(), e.getPropertyType(), e.getBudgetPreference(),
                a.getConsultationType(), a.getStartTime(), a.getEndTime(), a.getStatus(),
                a.getInternalNotes(), mgmtLink, fbLink, fbSubmitted, a.getCreatedAt()
        );
    }

    private String csvCell(String value) {
        if (value == null) return "\"\"";
        String safe = value;
        if (!safe.isEmpty() && "=+-@\t\r".indexOf(safe.charAt(0)) >= 0) {
            safe = "'" + safe;
        }
        return "\"" + safe.replace("\"", "\"\"") + "\"";
    }
}
