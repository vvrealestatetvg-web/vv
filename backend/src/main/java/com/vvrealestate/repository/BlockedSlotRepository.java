package com.vvrealestate.repository;

import com.vvrealestate.entity.BlockedSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.time.LocalDateTime;
import java.util.List;

public interface BlockedSlotRepository extends JpaRepository<BlockedSlot, Long> {
    @Query("SELECT b FROM BlockedSlot b WHERE b.startTime < :endTime AND b.endTime > :startTime")
    List<BlockedSlot> findOverlapping(@Param("startTime") LocalDateTime startTime, @Param("endTime") LocalDateTime endTime);

    List<BlockedSlot> findAllByOrderByStartTimeAsc();
}
