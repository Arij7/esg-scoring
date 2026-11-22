package com.esg.platform.web;

import com.esg.platform.dto.PublicInfoResponse;
import com.esg.platform.model.Methodology;
import com.esg.platform.repository.IndicatorRepository;
import com.esg.platform.repository.MethodologyRepository;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Informations publiques (page d'accueil) : méthodologie active et liste des indicateurs. Aucune donnée d'entreprise. */
@RestController
@RequestMapping("/api/public")
public class PublicController {

    private final MethodologyRepository methodologyRepository;
    private final IndicatorRepository indicatorRepository;

    public PublicController(MethodologyRepository methodologyRepository, IndicatorRepository indicatorRepository) {
        this.methodologyRepository = methodologyRepository;
        this.indicatorRepository = indicatorRepository;
    }

    @GetMapping("/methodology")
    @Transactional(readOnly = true)
    public PublicInfoResponse methodology() {
        Methodology m = methodologyRepository.findByActiveTrue().orElse(null);
        List<PublicInfoResponse.PublicIndicator> indicators = indicatorRepository
                .findByActiveTrueOrderByPillarAscCodeAsc().stream()
                .map(i -> new PublicInfoResponse.PublicIndicator(i.getCode(), i.getLabel(), i.getPillar().name(),
                        i.getUnit(), i.getDirection().name()))
                .toList();
        return new PublicInfoResponse(
                m != null ? m.getVersion() : null,
                m != null ? m.getWeightE() : null,
                m != null ? m.getWeightS() : null,
                m != null ? m.getWeightG() : null,
                indicators);
    }
}
