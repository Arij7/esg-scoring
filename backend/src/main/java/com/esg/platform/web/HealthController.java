package com.esg.platform.web;

import com.esg.platform.model.Methodology;
import com.esg.platform.repository.IndicatorRepository;
import com.esg.platform.repository.MethodologyRepository;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.LinkedHashMap;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class HealthController {

    private final IndicatorRepository indicatorRepository;
    private final MethodologyRepository methodologyRepository;

    public HealthController(IndicatorRepository indicatorRepository,
                            MethodologyRepository methodologyRepository) {
        this.indicatorRepository = indicatorRepository;
        this.methodologyRepository = methodologyRepository;
    }

    @GetMapping("/health")
    public Map<String, Object> health() {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "UP");
        body.put("indicators", indicatorRepository.count());
        body.put("activeMethodology",
                methodologyRepository.findByActiveTrue().map(Methodology::getVersion).orElse("none"));
        return body;
    }
}
