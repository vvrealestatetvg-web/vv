package com.vvrealestate.repository;

import com.vvrealestate.entity.Location;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface LocationRepository extends JpaRepository<Location, Long> {
    List<Location> findByActiveTrueOrderByDisplayOrderAsc();
    List<Location> findAllByOrderByDisplayOrderAsc();
}
