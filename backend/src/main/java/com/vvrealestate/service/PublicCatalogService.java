package com.vvrealestate.service;

import com.vvrealestate.dto.PublicDtos.*;
import com.vvrealestate.entity.*;
import com.vvrealestate.entity.DomainEnums.PublicationStatus;
import com.vvrealestate.entity.DomainEnums.TransactionType;
import com.vvrealestate.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@Transactional(readOnly = true)
public class PublicCatalogService {

    private final BusinessSettingRepository settingRepository;
    private final BusinessHoursRepository hoursRepository;
    private final ServiceRepository serviceRepository;
    private final LocationRepository locationRepository;
    private final BudgetOptionRepository budgetOptionRepository;
    private final FeedbackRepository feedbackRepository;

    public PublicCatalogService(
            BusinessSettingRepository settingRepository,
            BusinessHoursRepository hoursRepository,
            ServiceRepository serviceRepository,
            LocationRepository locationRepository,
            BudgetOptionRepository budgetOptionRepository,
            FeedbackRepository feedbackRepository) {
        this.settingRepository = settingRepository;
        this.hoursRepository = hoursRepository;
        this.serviceRepository = serviceRepository;
        this.locationRepository = locationRepository;
        this.budgetOptionRepository = budgetOptionRepository;
        this.feedbackRepository = feedbackRepository;
    }

    public BusinessInfoResponse getBusinessInfo() {
        Map<String, String> settings = settingRepository.findAll().stream()
                .collect(Collectors.toMap(BusinessSetting::getSettingKey, BusinessSetting::getSettingValue));

        List<BusinessHoursItem> hours = hoursRepository.findAllByOrderByDayOfWeekAsc().stream()
                .map(h -> new BusinessHoursItem(
                        h.getDayOfWeek(),
                        h.getOpeningTime().toString().substring(0, 5),
                        h.getClosingTime().toString().substring(0, 5),
                        h.isActive()))
                .toList();

        int duration = 30;
        try {
            duration = Integer.parseInt(settings.getOrDefault("appointment_duration_minutes", "30"));
        } catch (NumberFormatException ignored) {}

        return new BusinessInfoResponse(
                settings.getOrDefault("business_name", "V.V Real Estate"),
                settings.getOrDefault("founder_name", "R. Krishnamoorthy"),
                settings.getOrDefault("established_year", "2011"),
                settings.getOrDefault("office_address", "Near Sub Registrar Office, Thiruvalangadu, Tiruvallur District, Tamil Nadu, India"),
                settings.getOrDefault("office_address_tamil", "சார்பதிவாளர் அலுவலகம் அருகில், திருவாலங்காடு, திருவள்ளூர் மாவட்டம், தமிழ்நாடு, இந்தியா"),
                settings.getOrDefault("contact_number", "+91 9791598189"),
                settings.getOrDefault("whatsapp_number", "+91 9791598189"),
                Boolean.parseBoolean(settings.getOrDefault("whatsapp_enabled", "true")),
                settings.getOrDefault("google_maps_url", "https://share.google/XxUYCZZ2AcPjRrqM6"),
                settings.getOrDefault("tagline_en", "Your Property. Our Responsibility."),
                settings.getOrDefault("tagline_ta", "உங்கள் சொத்து, எங்கள் பொறுப்பு."),
                settings.getOrDefault("working_hours_mon_sat", "9:00 AM – 6:00 PM"),
                settings.getOrDefault("working_hours_sun", "9:00 AM – 1:00 PM"),
                duration,
                settings.getOrDefault("office_photo_url", "/images/office-photo.jpg"),
                hours
        );
    }

    public List<ServiceResponse> getActiveServices() {
        return serviceRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(s -> new ServiceResponse(
                        s.getId(), s.getSlug(), s.getServiceName(), s.getTamilName(),
                        s.getDescription(), s.getTamilDescription(), s.getCategory(), s.getExternalUrl()))
                .toList();
    }

    public List<LocationResponse> getActiveLocations() {
        return locationRepository.findByActiveTrueOrderByDisplayOrderAsc().stream()
                .map(l -> new LocationResponse(l.getId(), l.getLocationName(), l.getTamilName()))
                .toList();
    }

    public List<BudgetOptionResponse> getBudgetOptions(TransactionType transactionType) {
        List<BudgetOption> list = (transactionType == null)
                ? budgetOptionRepository.findByActiveTrueOrderByTransactionTypeAscDisplayOrderAsc()
                : budgetOptionRepository.findByTransactionTypeAndActiveTrueOrderByDisplayOrderAsc(transactionType);

        return list.stream()
                .map(b -> new BudgetOptionResponse(
                        b.getId(), b.getTransactionType(), b.getMinimumAmount(),
                        b.getMaximumAmount(), b.getLabel(), b.getTamilLabel()))
                .toList();
    }

    public List<TestimonialResponse> getApprovedTestimonials() {
        return feedbackRepository.findPublicTestimonials(PublicationStatus.APPROVED).stream()
                .map(f -> new TestimonialResponse(
                        f.getId(),
                        f.getCustomer().getFullName(),
                        f.getCustomer().getCurrentArea(),
                        f.getRating(),
                        f.getConsultationExperience(),
                        f.getComments(),
                        f.getRecommendation(),
                        f.getCreatedAt()))
                .toList();
    }
}
