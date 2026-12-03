package com.timbangan.api.service;

import com.timbangan.api.entity.WeightUnit;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;

import static org.junit.jupiter.api.Assertions.assertEquals;

class WeightConverterTest {

    @Test
    void gramStaysTheSame() {
        assertEquals(new BigDecimal("500.000"),
                WeightConverter.toGrams(new BigDecimal("500"), WeightUnit.G));
    }

    @Test
    void kilogramIsThousandGrams() {
        assertEquals(new BigDecimal("12450.000"),
                WeightConverter.toGrams(new BigDecimal("12.45"), WeightUnit.KG));
    }

    @Test
    void poundUsesExactFactor() {
        assertEquals(new BigDecimal("453.592"),
                WeightConverter.toGrams(new BigDecimal("1"), WeightUnit.LB));
        assertEquals(new BigDecimal("1406.136"),
                WeightConverter.toGrams(new BigDecimal("3.1"), WeightUnit.LB));
    }
}