package com.esg.platform.dto;

import java.math.BigDecimal;

public record ValueResponse(String indicatorCode, String label, String pillar, String unit, String direction,
                            BigDecimal numericValue, Boolean booleanValue, BigDecimal normalizedScore) {
}
