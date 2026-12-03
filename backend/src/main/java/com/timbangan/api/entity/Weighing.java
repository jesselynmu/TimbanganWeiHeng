package com.timbangan.api.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.Instant;

/** Satu hasil penimbangan (tabel weihings). Dihapus secara soft delete lewat deleted_at. */
@Entity
@Table(name = "weihings")
public class Weighing {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** Angka persis seperti di layar timbangan, dalam satuan {@link #unit}. */
    @Column(name = "weight_value", nullable = false, precision = 12, scale = 3)
    private BigDecimal weightValue;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 100)
    private WeightUnit unit;

    /** Berat ternormalisasi dalam gram, dihitung server. */
    @Column(name = "weight_grams", nullable = false, precision = 14, scale = 3)
    private BigDecimal weightGrams;

    @Column(name = "battery_level")
    private Integer batteryLevel;

    /** Paket 5 byte dari timbangan dalam hex (10 karakter), untuk penelusuran jika ada selisih. */
    @Column(name = "raw_packet", nullable = false, length = 100)
    private String rawPacket;

    @Column(name = "batch_label", length = 100)
    private String batchLabel;

    @Column(length = 255)
    private String note;

    @Column(name = "weighed_at", nullable = false)
    private Instant weighedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "deleted_at")
    private Instant deletedAt;

    protected Weighing() {
        // diperlukan JPA
    }

    public Weighing(User user, BigDecimal weightValue, WeightUnit unit, BigDecimal weightGrams,
                    Integer batteryLevel, String rawPacket, String batchLabel, String note,
                    Instant weighedAt, Instant createdAt) {
        this.user = user;
        this.weightValue = weightValue;
        this.unit = unit;
        this.weightGrams = weightGrams;
        this.batteryLevel = batteryLevel;
        this.rawPacket = rawPacket;
        this.batchLabel = batchLabel;
        this.note = note;
        this.weighedAt = weighedAt;
        this.createdAt = createdAt;
    }

    /** Menandai data sebagai terhapus (soft delete). */
    public void markDeleted(Instant when) {
        this.deletedAt = when;
    }

    public Long getId() { return id; }
    public User getUser() { return user; }
    public BigDecimal getWeightValue() { return weightValue; }
    public WeightUnit getUnit() { return unit; }
    public BigDecimal getWeightGrams() { return weightGrams; }
    public Integer getBatteryLevel() { return batteryLevel; }
    public String getRawPacket() { return rawPacket; }
    public String getBatchLabel() { return batchLabel; }
    public String getNote() { return note; }
    public Instant getWeighedAt() { return weighedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getDeletedAt() { return deletedAt; }
}