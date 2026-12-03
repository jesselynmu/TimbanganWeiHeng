package com.timbangan.api.security;

import com.timbangan.api.entity.Role;

/** Identitas pengguna yang sedang login, diambil dari token dan database. */
public record AuthUser(Long id, String username, Role role) {
}