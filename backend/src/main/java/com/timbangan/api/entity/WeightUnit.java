package com.timbangan.api.entity;

import java.math.BigDecimal;

/** Satuan berat yang boleh disimpan (MVP: g, kg, lb). */
public enum WeightUnit {
    G(new BigDecimal("1")),
    KG(new BigDecimal("1000")),
    OZ(new BigDecimal("28.349523125")),
    LB(new BigDecimal("453.59237"));

    private final BigDecimal gramsPerUnit;

    WeightUnit(BigDecimal gramsPerUnit) {
        this.gramsPerUnit = gramsPerUnit;
    }

    public BigDecimal getGramsPerUnit() {
        return gramsPerUnit;
    }
}