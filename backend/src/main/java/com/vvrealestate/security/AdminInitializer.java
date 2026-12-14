package com.vvrealestate.security;

import com.vvrealestate.entity.AdminUser;
import com.vvrealestate.repository.AdminUserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class AdminInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(AdminInitializer.class);

    private final AdminUserRepository adminUserRepository;
    private final PasswordEncoder passwordEncoder;
    private final String initUsername;
    private final String initPassword;

    public AdminInitializer(
            AdminUserRepository adminUserRepository,
            PasswordEncoder passwordEncoder,
            @Value("${app.admin.init-username:vvadmin}") String initUsername,
            @Value("${app.admin.init-password:}") String initPassword) {
        this.adminUserRepository = adminUserRepository;
        this.passwordEncoder = passwordEncoder;
        this.initUsername = initUsername;
        this.initPassword = initPassword;
    }

    @Override
    public void run(String... args) {
        if (adminUserRepository.count() > 0) {
            return;
        }
        if (initPassword == null || initPassword.isBlank()) {
            log.warn("No admin users exist and ADMIN_INIT_PASSWORD is not configured. Admin login will remain disabled until initialized via environment variables.");
            return;
        }
        AdminUser admin = new AdminUser();
        admin.setUsername(initUsername.trim());
        admin.setPasswordHash(passwordEncoder.encode(initPassword));
        admin.setRole("ROLE_ADMIN");
        admin.setActive(true);
        adminUserRepository.save(admin);
        log.info("Initialized initial administrator account with username '{}'", admin.getUsername());
    }
}
