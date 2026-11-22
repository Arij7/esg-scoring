package com.esg.platform.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record EvaluationSummary(Long id, Integer period, String status, BigDecimal scoreGlobal,
                                LocalDateTime createdAt, LocalDateTime completedAt) {
}
