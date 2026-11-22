package com.esg.platform.service;

import com.esg.platform.config.AuthUser;
import com.esg.platform.dto.*;
import com.esg.platform.model.*;
import com.esg.platform.repository.CompanyRepository;
import com.esg.platform.repository.EvaluationRepository;
import com.esg.platform.repository.IndicatorRepository;
import com.esg.platform.repository.MethodologyRepository;
import com.esg.platform.scoring.ScoringEngine;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
public class EvaluationService {

    private final EvaluationRepository evaluationRepository;
    private final CompanyRepository companyRepository;
    private final MethodologyRepository methodologyRepository;
    private final IndicatorRepository indicatorRepository;

    public EvaluationService(EvaluationRepository evaluationRepository, CompanyRepository companyRepository,
                             MethodologyRepository methodologyRepository, IndicatorRepository indicatorRepository) {
        this.evaluationRepository = evaluationRepository;
        this.companyRepository = companyRepository;
        this.methodologyRepository = methodologyRepository;
        this.indicatorRepository = indicatorRepository;
    }

    // ---------------------------------------------------------------- lecture

    @Transactional(readOnly = true)
    public List<EvaluationSummary> list(AuthUser user) {
        Long companyId = requireCompany(user);
        return evaluationRepository.findByCompany_IdOrderByPeriodDesc(companyId).stream()
                .map(e -> new EvaluationSummary(e.getId(), e.getPeriod(), e.getStatus().name(),
                        e.getScore() != null ? e.getScore().getScoreGlobal() : null,
                        e.getCreatedAt(), e.getCompletedAt()))
                .toList();
    }

    @Transactional(readOnly = true)
    public EvaluationDetail get(AuthUser user, Long id) {
        return toDetail(findOwned(user, id));
    }

    // ---------------------------------------------------------------- UC04 : créer

    @Transactional
    public EvaluationDetail create(AuthUser user, CreateEvaluationRequest req) {
        Long companyId = requireCompany(user);
        Company company = companyRepository.findById(companyId)
                .orElseThrow(() -> new ApiException(HttpStatus.FORBIDDEN, "NO_COMPANY", "Entreprise introuvable"));
        if (!company.isProfileComplete()) {
            throw new ApiException(HttpStatus.CONFLICT, "PROFILE_INCOMPLETE",
                    "Complétez d'abord le profil de votre entreprise");
        }
        if (evaluationRepository.existsByCompany_IdAndPeriod(companyId, req.period())) {
            throw new ApiException(HttpStatus.CONFLICT, "EVALUATION_EXISTS",
                    "Une évaluation existe déjà pour la période " + req.period(), String.valueOf(req.period()));
        }
        Methodology methodology = methodologyRepository.findByActiveTrue()
                .orElseThrow(() -> new ApiException(HttpStatus.INTERNAL_SERVER_ERROR, "NO_METHODOLOGY",
                        "Aucune méthodologie active"));

        Evaluation evaluation = new Evaluation();
        evaluation.setCompany(company);
        evaluation.setMethodology(methodology);
        evaluation.setPeriod(req.period());
        evaluation = evaluationRepository.saveAndFlush(evaluation);
        return toDetail(evaluation);
    }

    // ---------------------------------------------------------------- UC05 : saisir

    @Transactional
    public EvaluationDetail saveValues(AuthUser user, Long id, SaveValuesRequest req) {
        Evaluation evaluation = findOwned(user, id);
        requireDraft(evaluation);

        Map<String, Indicator> indicatorsByCode = indicatorRepository.findByActiveTrueOrderByPillarAscCodeAsc()
                .stream().collect(Collectors.toMap(Indicator::getCode, i -> i));

        Map<Long, IndicatorValue> existing = new HashMap<>();
        for (IndicatorValue v : evaluation.getValues()) {
            existing.put(v.getIndicator().getId(), v);
        }

        for (IndicatorValueInput input : req.values()) {
            Indicator indicator = indicatorsByCode.get(input.indicatorCode());
            if (indicator == null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "UNKNOWN_INDICATOR",
                        "Indicateur inconnu : " + input.indicatorCode(), input.indicatorCode());
            }
            checkValue(indicator, input);

            IndicatorValue value = existing.get(indicator.getId());
            if (value == null) {
                value = new IndicatorValue();
                value.setIndicator(indicator);
                evaluation.addValue(value);
                existing.put(indicator.getId(), value);
            }
            value.setNumericValue(input.numericValue());
            value.setBooleanValue(input.booleanValue());
            value.setNormalizedScore(null);
        }

        evaluation = evaluationRepository.saveAndFlush(evaluation);
        return toDetail(evaluation);
    }

    /** UC06 : contrôle d'une valeur saisie. */
    private void checkValue(Indicator indicator, IndicatorValueInput input) {
        String code = indicator.getCode();
        if (indicator.getDirection() == ScoringDirection.BOOLEAN) {
            if (input.booleanValue() == null || input.numericValue() != null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALUE_MUST_BE_BOOLEAN",
                        code + " : fournir uniquement booleanValue (true ou false)", code);
            }
        } else {
            if (input.numericValue() == null || input.booleanValue() != null) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALUE_MUST_BE_NUMERIC",
                        code + " : fournir uniquement numericValue", code);
            }
            if (input.numericValue().compareTo(BigDecimal.ZERO) < 0) {
                throw new ApiException(HttpStatus.BAD_REQUEST, "VALUE_NEGATIVE",
                        code + " : la valeur ne peut pas être négative", code);
            }
        }
    }

    // ---------------------------------------------------------------- UC06 + UC07 : valider et calculer

    @Transactional
    public EvaluationDetail submit(AuthUser user, Long id) {
        Evaluation evaluation = findOwned(user, id);
        requireDraft(evaluation);

        List<Indicator> activeIndicators = indicatorRepository.findByActiveTrueOrderByPillarAscCodeAsc();
        Map<Long, IndicatorValue> valuesByIndicator = new HashMap<>();
        for (IndicatorValue v : evaluation.getValues()) {
            valuesByIndicator.put(v.getIndicator().getId(), v);
        }

        List<String> missing = activeIndicators.stream()
                .filter(i -> !valuesByIndicator.containsKey(i.getId()))
                .map(Indicator::getCode)
                .toList();
        if (!missing.isEmpty()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "MISSING_INDICATORS",
                    "Indicateurs manquants : " + String.join(", ", missing), String.join(",", missing));
        }

        List<ScoringEngine.IndicatorInput> inputs = new ArrayList<>();
        for (Indicator i : activeIndicators) {
            IndicatorValue v = valuesByIndicator.get(i.getId());
            ScoringEngine.IndicatorInput input = new ScoringEngine.IndicatorInput(
                    i.getPillar(), i.getDirection(), i.getMinThreshold(), i.getMaxThreshold(), i.getWeight(),
                    v.getNumericValue(), v.getBooleanValue());
            v.setNormalizedScore(ScoringEngine.normalize(input));
            inputs.add(input);
        }

        Methodology m = evaluation.getMethodology();
        ScoringEngine.Result result = ScoringEngine.compute(inputs,
                new ScoringEngine.PillarWeights(m.getWeightE(), m.getWeightS(), m.getWeightG()));

        Score score = new Score();
        score.setScoreE(result.scoreE());
        score.setScoreS(result.scoreS());
        score.setScoreG(result.scoreG());
        score.setScoreGlobal(result.scoreGlobal());
        evaluation.setScore(score);
        evaluation.setStatus(EvaluationStatus.SCORED);
        evaluation.setCompletedAt(LocalDateTime.now());

        evaluation = evaluationRepository.saveAndFlush(evaluation);
        return toDetail(evaluation);
    }

    // ---------------------------------------------------------------- utilitaires

    private Long requireCompany(AuthUser user) {
        if (user.companyId() == null) {
            throw new ApiException(HttpStatus.FORBIDDEN, "NO_COMPANY", "Ce compte n'est rattaché à aucune entreprise");
        }
        return user.companyId();
    }

    /** Un utilisateur ne voit que les évaluations de SON entreprise : sinon 404 (on ne révèle pas leur existence). */
    private Evaluation findOwned(AuthUser user, Long id) {
        Long companyId = requireCompany(user);
        Evaluation evaluation = evaluationRepository.findById(id)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "EVALUATION_NOT_FOUND", "Évaluation introuvable"));
        if (!evaluation.getCompany().getId().equals(companyId)) {
            throw new ApiException(HttpStatus.NOT_FOUND, "EVALUATION_NOT_FOUND", "Évaluation introuvable");
        }
        return evaluation;
    }

    private void requireDraft(Evaluation evaluation) {
        if (evaluation.getStatus() != EvaluationStatus.DRAFT) {
            throw new ApiException(HttpStatus.CONFLICT, "EVALUATION_LOCKED",
                    "Évaluation déjà calculée : elle n'est plus modifiable");
        }
    }

    private EvaluationDetail toDetail(Evaluation e) {
        Comparator<IndicatorValue> order = Comparator
                .comparing((IndicatorValue v) -> v.getIndicator().getPillar())
                .thenComparing(v -> v.getIndicator().getCode());

        List<ValueResponse> values = e.getValues().stream().sorted(order)
                .map(v -> new ValueResponse(
                        v.getIndicator().getCode(), v.getIndicator().getLabel(),
                        v.getIndicator().getPillar().name(), v.getIndicator().getUnit(),
                        v.getIndicator().getDirection().name(),
                        v.getNumericValue(), v.getBooleanValue(), v.getNormalizedScore()))
                .toList();

        ScoreResponse score = e.getScore() == null ? null : new ScoreResponse(
                e.getScore().getScoreE(), e.getScore().getScoreS(), e.getScore().getScoreG(),
                e.getScore().getScoreGlobal(), e.getScore().getComputedAt());

        return new EvaluationDetail(e.getId(), e.getPeriod(), e.getStatus().name(),
                e.getMethodology().getVersion(), e.getCreatedAt(), e.getCompletedAt(), values, score);
    }
}
