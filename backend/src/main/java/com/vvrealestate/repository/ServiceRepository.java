package com.vvrealestate.repository;

import com.vvrealestate.entity.ServiceEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ServiceRepository extends JpaRepository<ServiceEntity, Long> {
    List<ServiceEntity> findByActiveTrueOrderByDisplayOrderAsc();
    List<ServiceEntity> findAllByOrderByDisplayOrderAsc();
    Optional<ServiceEntity> findBySlug(String slug);
}
