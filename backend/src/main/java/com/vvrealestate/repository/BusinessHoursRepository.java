package com.vvrealestate.repository;

import com.vvrealestate.entity.BusinessHours;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface BusinessHoursRepository extends JpaRepository<BusinessHours, Long> {
    Optional<BusinessHours> findByDayOfWeek(int dayOfWeek);
    List<BusinessHours> findAllByOrderByDayOfWeekAsc();
}
