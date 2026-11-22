package com.esg.platform.dto;

import java.math.BigDecimal;
import java.util.List;

public record PublicInfoResponse(String methodologyVersion, BigDecimal weightE, BigDecimal weightS,
                                 BigDecimal weightG, List<PublicIndicator> indicators) {

    public record PublicIndicator(String code, String label, String pillar, String unit, String direction) {
    }
}
