package com.vvrealestate;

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
import com.vvrealestate.service.SchedulingService;
import com.vvrealestate.util.TimeZoneConstants;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyList;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SchedulingServiceUnitTest {

    @Mock private BusinessHoursRepository hoursRepository;
    @Mock private BlockedSlotRepository blockedSlotRepository;
    @Mock private AppointmentRepository appointmentRepository;
    @Mock private BusinessSettingRepository settingRepository;

    private SchedulingService schedulingService;

    @BeforeEach
    void setUp() {
        schedulingService = new SchedulingService(
                hoursRepository, blockedSlotRepository, appointmentRepository, settingRepository);
    }

    @Test
    void rejectsPastDateTime() {
        LocalDateTime yesterday = LocalDateTime.now(TimeZoneConstants.IST).minusDays(1).withHour(10).withMinute(0);
        assertThatThrownBy(() -> schedulingService.validateAndLockSlot(yesterday, null))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("past");
    }

    @Test
    void rejectsOutsideSundayHours() {
        LocalDate nextSunday = LocalDate.now(TimeZoneConstants.IST).plusDays(1);
        while (nextSunday.getDayOfWeek() != DayOfWeek.SUNDAY) {
            nextSunday = nextSunday.plusDays(1);
        }

        BusinessHours sunHours = new BusinessHours();
        sunHours.setDayOfWeek(7);
        sunHours.setOpeningTime(LocalTime.of(9, 0));
        sunHours.setClosingTime(LocalTime.of(13, 0));
        sunHours.setActive(true);

        when(settingRepository.findBySettingKey("appointment_duration_minutes")).thenReturn(Optional.empty());
        when(hoursRepository.findByDayOfWeek(7)).thenReturn(Optional.of(sunHours));

        LocalDateTime sundayAfternoon = nextSunday.atTime(14, 0);
        assertThatThrownBy(() -> schedulingService.validateAndLockSlot(sundayAfternoon, null))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("outside working hours");
    }

    @Test
    void rejectsBlockedSlot() {
        LocalDate nextMonday = LocalDate.now(TimeZoneConstants.IST).plusDays(1);
        while (nextMonday.getDayOfWeek() != DayOfWeek.MONDAY) {
            nextMonday = nextMonday.plusDays(1);
        }

        BusinessHours monHours = new BusinessHours();
        monHours.setDayOfWeek(1);
        monHours.setOpeningTime(LocalTime.of(9, 0));
        monHours.setClosingTime(LocalTime.of(18, 0));
        monHours.setActive(true);

        BlockedSlot blocked = new BlockedSlot();
        blocked.setStartTime(nextMonday.atTime(10, 0));
        blocked.setEndTime(nextMonday.atTime(11, 0));

        when(settingRepository.findBySettingKey("appointment_duration_minutes")).thenReturn(Optional.empty());
        when(hoursRepository.findByDayOfWeek(1)).thenReturn(Optional.of(monHours));
        when(blockedSlotRepository.findOverlapping(any(), any())).thenReturn(List.of(blocked));

        LocalDate targetMonday = nextMonday;
        assertThatThrownBy(() -> schedulingService.validateAndLockSlot(targetMonday.atTime(10, 0), null))
                .isInstanceOf(ApiException.class)
                .hasMessageContaining("unavailable");
    }

    @Test
    void locksValidSlot() {
        LocalDate nextTuesday = LocalDate.now(TimeZoneConstants.IST).plusDays(1);
        while (nextTuesday.getDayOfWeek() != DayOfWeek.TUESDAY) {
            nextTuesday = nextTuesday.plusDays(1);
        }

        BusinessSetting duration = new BusinessSetting();
        duration.setSettingValue("30");

        BusinessHours tueHours = new BusinessHours();
        tueHours.setDayOfWeek(2);
        tueHours.setOpeningTime(LocalTime.of(9, 0));
        tueHours.setClosingTime(LocalTime.of(18, 0));
        tueHours.setActive(true);

        when(settingRepository.findBySettingKey("appointment_duration_minutes")).thenReturn(Optional.of(duration));
        when(hoursRepository.findByDayOfWeek(2)).thenReturn(Optional.of(tueHours));
        when(blockedSlotRepository.findOverlapping(any(), any())).thenReturn(List.of());
        when(appointmentRepository.findOverlappingActiveAppointmentsForUpdate(anyList(), any(), any())).thenReturn(List.of());

        SchedulingService.ReservationResult res = schedulingService.validateAndLockSlot(nextTuesday.atTime(11, 0), null);
        assertThat(res.endTime()).isEqualTo(nextTuesday.atTime(11, 30));
        assertThat(res.activeSlotKey()).contains("11:00:00");
    }
}
