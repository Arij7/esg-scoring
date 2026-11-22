package com.esg.platform.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public record ScoreResponse(BigDecimal scoreE, BigDecimal scoreS, BigDecimal scoreG, BigDecimal scoreGlobal,
                            LocalDateTime computedAt) {
}
