package com.esg.platform.web;

import com.esg.platform.model.Indicator;
import com.esg.platform.repository.IndicatorRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.math.BigDecimal;
import java.util.List;

@RestController
@RequestMapping("/api/indicators")
public class IndicatorController {

    public record IndicatorResponse(Long id, String code, String label, String pillar, String unit,
                                    String direction, BigDecimal minThreshold, BigDecimal maxThreshold,
                                    BigDecimal weight) {
        static IndicatorResponse from(Indicator i) {
            return new IndicatorResponse(i.getId(), i.getCode(), i.getLabel(), i.getPillar().name(),
                    i.getUnit(), i.getDirection().name(), i.getMinThreshold(), i.getMaxThreshold(),
                    i.getWeight());
        }
    }

    private final IndicatorRepository indicatorRepository;

    public IndicatorController(IndicatorRepository indicatorRepository) {
        this.indicatorRepository = indicatorRepository;
    }

    @GetMapping
    public List<IndicatorResponse> list() {
        return indicatorRepository.findByActiveTrueOrderByPillarAscCodeAsc()
                .stream().map(IndicatorResponse::from).toList();
    }
}
