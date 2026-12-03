package com.timbangan.api.dto;

import com.timbangan.api.entity.WeightUnit;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * @param weightValue angka seperti di layar timbangan
 * @param unit        G, KG, atau LB
 * @param weighedAt   waktu penimbangan dari browser, format ISO-8601 (mis. 2026-12-02T09:00:00Z)
 * @param rawPacket   5 byte paket timbangan dalam hex tanpa spasi (10 karakter), mis. 0004DD0224
 * @param batteryLevel level baterai 0-4 (opsional)
 */
public record WeighingRequest(
        @NotNull(message = "Berat wajib diisi")
        @DecimalMin(value = "0", inclusive = false, message = "Berat harus lebih dari 0")
        @Digits(integer = 9, fraction = 3, message = "Berat maksimal 3 angka desimal")
        BigDecimal weightValue,

        @NotNull(message = "Satuan wajib diisi")
        WeightUnit unit,

        @NotNull(message = "Waktu penimbangan wajib diisi")
        Instant weighedAt,

        @NotNull(message = "Paket mentah wajib diisi")
        @Pattern(regexp = "^[0-9A-Fa-f]{10}$", message = "Paket harus 10 karakter hex")
        String rawPacket,

        @Min(0) @Max(4)
        Integer batteryLevel,

        @Size(max = 100, message = "Batch maksimal 100 karakter")
        String batchLabel,

        @Size(max = 255, message = "Catatan maksimal 255 karakter")
        String note) {
}