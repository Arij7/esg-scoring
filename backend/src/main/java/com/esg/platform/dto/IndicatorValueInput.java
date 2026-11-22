package com.esg.platform.dto;

import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;

public record IndicatorValueInput(@NotBlank String indicatorCode, BigDecimal numericValue, Boolean booleanValue) {
}
