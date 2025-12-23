package com.reddit.config;

import com.reddit.entity.Role;
import com.reddit.entity.Role.RoleType;
import com.reddit.repository.RoleRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer {

    private final RoleRepository roleRepository;

    @PostConstruct
    public void initRoles() {
        for (RoleType type : RoleType.values()) {
            roleRepository.findByName(type).orElseGet(() -> {
                Role r = new Role();
                r.setName(type);
                return roleRepository.save(r);
            });
        }
    }
}
