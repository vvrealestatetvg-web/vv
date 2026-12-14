package com.vvrealestate.repository;

import com.vvrealestate.entity.AdminUser;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface AdminUserRepository extends JpaRepository<AdminUser, Long> {
    Optional<AdminUser> findByUsernameAndActiveTrue(String username);
    Optional<AdminUser> findByUsername(String username);
}
