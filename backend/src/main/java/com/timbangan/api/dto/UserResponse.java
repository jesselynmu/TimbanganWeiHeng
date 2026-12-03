package com.timbangan.api.dto;

import com.timbangan.api.entity.Role;
import com.timbangan.api.entity.User;

public record UserResponse(Long id, String username, String fullName, Role role) {

    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getUsername(), user.getFullName(), user.getRole());
    }
}