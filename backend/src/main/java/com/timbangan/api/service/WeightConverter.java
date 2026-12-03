package com.timbangan.api.service;

import com.timbangan.api.entity.WeightUnit;

import java.math.BigDecimal;
import java.math.RoundingMode;

/** Konversi berat ke gram dengan BigDecimal (tanpa float, supaya tidak ada selisih pembulatan). */
public final class WeightConverter {

    private WeightConverter() {
    }

    /** @return berat dalam gram, dibulatkan ke 3 angka desimal (HALF_UP) */
    public static BigDecimal toGrams(BigDecimal value, WeightUnit unit) {
        return value.multiply(unit.getGramsPerUnit()).setScale(3, RoundingMode.HALF_UP);
    }
}