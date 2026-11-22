package com.esg.platform.dto;

import java.time.LocalDateTime;
import java.util.List;

public record EvaluationDetail(Long id, Integer period, String status, String methodologyVersion,
                               LocalDateTime createdAt, LocalDateTime completedAt,
                               List<ValueResponse> values, ScoreResponse score) {
}
