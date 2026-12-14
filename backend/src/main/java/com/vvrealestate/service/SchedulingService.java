package com.vvrealestate.service;

import com.vvrealestate.dto.PublicDtos.AvailableSlotsResponse;
import com.vvrealestate.dto.PublicDtos.SlotItem;
import com.vvrealestate.entity.Appointment;
import com.vvrealestate.entity.BlockedSlot;
import com.vvrealestate.entity.BusinessHours;
import com.vvrealestate.entity.BusinessSetting;
import com.vvrealestate.entity.DomainEnums.AppointmentStatus;
import com.vvrealestate.exception.ApiException;
import com.vvrealestate.repository.AppointmentRepository;
import com.vvrealestate.repository.BlockedSlotRepository;
import com.vvrealestate.repository.BusinessHoursRepository;
import com.vvrealestate.repository.BusinessSettingRepository;
import com.vvrealestate.util.TimeZoneConstants;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.*;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

@Service
public class SchedulingService {

    public static final List<AppointmentStatus> ACTIVE_SLOT_STATUSES = List.of(
            AppointmentStatus.PENDING,
            AppointmentStatus.CONFIRMED,
            AppointmentStatus.RESCHEDULED
    );

    private static final DateTimeFormatter LABEL_FMT = DateTimeFormatter.ofPattern("hh:mm a");
    private static final DateTimeFormatter KEY_FMT = DateTimeFormatter.ISO_LOCAL_DATE_TIME;

    private final BusinessHoursRepository businessHoursRepository;
    private final BlockedSlotRepository blockedSlotRepository;
    private final AppointmentRepository appointmentRepository;
    private final BusinessSettingRepository businessSettingRepository;

    public SchedulingService(
            BusinessHoursRepository businessHoursRepository,
            BlockedSlotRepository blockedSlotRepository,
            AppointmentRepository appointmentRepository,
            BusinessSettingRepository businessSettingRepository) {
        this.businessHoursRepository = businessHoursRepository;
        this.blockedSlotRepository = blockedSlotRepository;
        this.appointmentRepository = appointmentRepository;
        this.businessSettingRepository = businessSettingRepository;
    }

    public int getDurationMinutes() {
        return businessSettingRepository.findBySettingKey("appointment_duration_minutes")
                .map(BusinessSetting::getSettingValue)
                .map(val -> {
                    try {
                        int d = Integer.parseInt(val);
                        return (d >= 15 && d <= 120) ? d : 30;
                    } catch (NumberFormatException e) {
                        return 30;
                    }
                })
                .orElse(30);
    }

    @Transactional(readOnly = true)
    public AvailableSlotsResponse getAvailableSlots(LocalDate date) {
        LocalDate todayIst = LocalDate.now(TimeZoneConstants.IST);
        LocalDateTime nowIst = LocalDateTime.now(TimeZoneConstants.IST);
        int duration = getDurationMinutes();

        if (date.isBefore(todayIst)) {
            return new AvailableSlotsResponse(date, TimeZoneConstants.IST.getId(), duration, false, List.of());
        }

        BusinessHours hours = businessHoursRepository.findByDayOfWeek(date.getDayOfWeek().getValue())
                .orElse(null);
        if (hours == null || !hours.isActive()) {
            return new AvailableSlotsResponse(date, TimeZoneConstants.IST.getId(), duration, false, List.of());
        }

        LocalDateTime windowStart = date.atTime(hours.getOpeningTime());
        LocalDateTime windowEnd = date.atTime(hours.getClosingTime());

        List<BlockedSlot> blocked = blockedSlotRepository.findOverlapping(windowStart, windowEnd);
        List<Appointment> booked = appointmentRepository.findActiveInWindow(ACTIVE_SLOT_STATUSES, windowStart, windowEnd);

        List<SlotItem> slots = new ArrayList<>();
        LocalDateTime cursor = windowStart;
        while (!cursor.plusMinutes(duration).isAfter(windowEnd)) {
            LocalDateTime slotEnd = cursor.plusMinutes(duration);
            boolean available = true;
            String reason = null;

            if (!cursor.isAfter(nowIst)) {
                available = false;
                reason = "PAST";
            } else if (overlapsBlocked(cursor, slotEnd, blocked)) {
                available = false;
                reason = "BLOCKED";
            } else if (overlapsAppointment(cursor, slotEnd, booked, null)) {
                available = false;
                reason = "BOOKED";
            }

            slots.add(new SlotItem(
                    cursor.format(KEY_FMT),
                    slotEnd.format(KEY_FMT),
                    cursor.format(LABEL_FMT),
                    available,
                    reason
            ));
            cursor = cursor.plusMinutes(duration);
        }

        return new AvailableSlotsResponse(date, TimeZoneConstants.IST.getId(), duration, true, slots);
    }

    @Transactional
    public ReservationResult validateAndLockSlot(LocalDateTime startTime, Long excludeAppointmentId) {
        if (startTime == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_SLOT", "Appointment date and time are required");
        }

        LocalDateTime normalizedStart = startTime.withSecond(0).withNano(0);
        LocalDateTime nowIst = LocalDateTime.now(TimeZoneConstants.IST);
        if (!normalizedStart.isAfter(nowIst)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "PAST_SLOT", "Cannot schedule an appointment in the past");
        }

        int duration = getDurationMinutes();
        LocalDateTime endTime = normalizedStart.plusMinutes(duration);

        BusinessHours hours = businessHoursRepository.findByDayOfWeek(normalizedStart.getDayOfWeek().getValue())
                .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "CLOSED_DAY", "Office is closed on the selected day"));
        if (!hours.isActive()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "CLOSED_DAY", "Office is closed on the selected day");
        }

        LocalDate date = normalizedStart.toLocalDate();
        LocalDateTime open = date.atTime(hours.getOpeningTime());
        LocalDateTime close = date.atTime(hours.getClosingTime());

        if (normalizedStart.isBefore(open) || endTime.isAfter(close)) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "OUTSIDE_HOURS", "Selected time is outside working hours");
        }

        long minutesFromOpen = Duration.between(open, normalizedStart).toMinutes();
        if (minutesFromOpen % duration != 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "INVALID_SLOT_ALIGNMENT", "Selected time does not match available appointment slot intervals");
        }

        List<BlockedSlot> blocked = blockedSlotRepository.findOverlapping(normalizedStart, endTime);
        if (!blocked.isEmpty()) {
            throw new ApiException(HttpStatus.CONFLICT, "SLOT_BLOCKED", "Selected time slot is unavailable");
        }

        List<Appointment> overlaps = appointmentRepository.findOverlappingActiveAppointmentsForUpdate(
                ACTIVE_SLOT_STATUSES, normalizedStart, endTime);
        boolean hasOtherOverlap = overlaps.stream()
                .anyMatch(a -> excludeAppointmentId == null || !a.getId().equals(excludeAppointmentId));

        if (hasOtherOverlap) {
            throw new ApiException(HttpStatus.CONFLICT, "SLOT_UNAVAILABLE", "Selected time slot has already been booked");
        }

        return new ReservationResult(normalizedStart, endTime, normalizedStart.format(KEY_FMT));
    }

    private boolean overlapsBlocked(LocalDateTime start, LocalDateTime end, List<BlockedSlot> blocked) {
        return blocked.stream().anyMatch(b -> b.getStartTime().isBefore(end) && b.getEndTime().isAfter(start));
    }

    private boolean overlapsAppointment(LocalDateTime start, LocalDateTime end, List<Appointment> appointments, Long excludeId) {
        return appointments.stream().anyMatch(a ->
                (excludeId == null || !a.getId().equals(excludeId))
                        && a.getStartTime().isBefore(end) && a.getEndTime().isAfter(start));
    }

    public record ReservationResult(LocalDateTime startTime, LocalDateTime endTime, String activeSlotKey) {}
}
