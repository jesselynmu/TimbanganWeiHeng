package com.timbangan.api.dto;

import com.timbangan.api.entity.Weighing;
import com.timbangan.api.entity.WeightUnit;

import java.math.BigDecimal;
import java.time.Instant;

public record WeighingResponse(
        Long id,
        BigDecimal weightValue,
        WeightUnit unit,
        BigDecimal weightGrams,
        Integer batteryLevel,
        String rawPacket,
        String batchLabel,
        String note,
        Instant weighedAt,
        Instant createdAt,
        Long userId,
        String recordedBy) {

    public static WeighingResponse from(Weighing w) {
        return new WeighingResponse(
                w.getId(), w.getWeightValue(), w.getUnit(), w.getWeightGrams(),
                w.getBatteryLevel(), w.getRawPacket(), w.getBatchLabel(), w.getNote(),
                w.getWeighedAt(), w.getCreatedAt(),
                w.getUser().getId(), w.getUser().getFullName());
    }
}