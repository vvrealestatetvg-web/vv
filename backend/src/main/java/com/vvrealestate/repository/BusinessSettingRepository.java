package com.vvrealestate.repository;

import com.vvrealestate.entity.BusinessSetting;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface BusinessSettingRepository extends JpaRepository<BusinessSetting, Long> {
    Optional<BusinessSetting> findBySettingKey(String settingKey);
}
