package com.timbangan.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

import java.time.LocalDateTime;
import java.util.Locale;
import java.util.Set;

/**
 * Akun pengguna (tabel user_weiheng). Baris diisi langsung lewat SQL (lihat insert-user.sql),
 * jadi entity ini hanya dibaca.
 */
@Entity
@Table(name = "user_weiheng")
public class User {

    /** Nilai kolom active (varchar) yang dianggap "aktif". */
    private static final Set<String> ACTIVE_VALUES =
            Set.of("1", "true", "y", "ya", "yes", "aktif", "active");

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String username;

    @Column(name = "full_name", length = 100)
    private String fullName;

    /** Hash BCrypt, disimpan di kolom "password". */
    @Column(name = "password", nullable = false, length = 100)
    private String passwordHash;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 100)
    private Role role;

    @Column(name = "active", length = 100)
    private String activeValue;

    @Column(name = "created_at", insertable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", insertable = false, updatable = false)
    private LocalDateTime updatedAt;

    protected User() {
        // diperlukan JPA
    }

    public Long getId() { return id; }
    public String getUsername() { return username; }
    public String getFullName() { return fullName; }
    public String getPasswordHash() { return passwordHash; }
    public Role getRole() { return role; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    /** Akun aktif jika kolom active berisi salah satu nilai di ACTIVE_VALUES. */
    public boolean isActive() {
        return activeValue != null
                && ACTIVE_VALUES.contains(activeValue.trim().toLowerCase(Locale.ROOT));
    }
}