package com.example.ems;

import com.example.ems.entity.User;
import com.example.ems.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DatabaseSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${app.admin.username:admin}")
    private String adminUsername;

    @Value("${app.admin.password:admin123}")
    private String adminPassword;

    public DatabaseSeeder(UserRepository userRepository, PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) throws Exception {
        var adminOpt = userRepository.findByUsername(adminUsername);
        if (adminOpt.isEmpty()) {
            User admin = User.builder()
                    .username(adminUsername)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .role("ADMIN")
                    .build();
            userRepository.save(admin);
            System.out.println("[DatabaseSeeder] Default admin user seeded successfully.");
        } else {
            User admin = adminOpt.get();
            // Force reset password to match configured environment password
            admin.setPasswordHash(passwordEncoder.encode(adminPassword));
            userRepository.save(admin);
            System.out.println("[DatabaseSeeder] Verified/reset admin password.");
        }
    }
}
