package com.vvrealestate.repository;

import com.vvrealestate.entity.FollowUp;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import java.util.List;

public interface FollowUpRepository extends JpaRepository<FollowUp, Long> {
    List<FollowUp> findByEnquiryIdOrderByFollowUpDateAsc(Long enquiryId);

    @Query("SELECT f FROM FollowUp f JOIN FETCH f.enquiry e JOIN FETCH e.customer ORDER BY f.followUpDate ASC")
    List<FollowUp> findAllWithDetails();
}
