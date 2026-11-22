package com.esg.platform.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotEmpty;

import java.util.List;

public record SaveValuesRequest(@NotEmpty @Valid List<IndicatorValueInput> values) {
}
