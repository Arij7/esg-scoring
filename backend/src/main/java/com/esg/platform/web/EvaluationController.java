package com.esg.platform.web;

import com.esg.platform.config.AuthUser;
import com.esg.platform.dto.CreateEvaluationRequest;
import com.esg.platform.dto.EvaluationDetail;
import com.esg.platform.dto.EvaluationSummary;
import com.esg.platform.dto.SaveValuesRequest;
import com.esg.platform.service.EvaluationService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/evaluations")
public class EvaluationController {

    private final EvaluationService evaluationService;

    public EvaluationController(EvaluationService evaluationService) {
        this.evaluationService = evaluationService;
    }

    @GetMapping
    public List<EvaluationSummary> list(@AuthenticationPrincipal AuthUser user) {
        return evaluationService.list(user);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public EvaluationDetail create(@AuthenticationPrincipal AuthUser user,
                                   @Valid @RequestBody CreateEvaluationRequest request) {
        return evaluationService.create(user, request);
    }

    @GetMapping("/{id}")
    public EvaluationDetail get(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return evaluationService.get(user, id);
    }

    @PutMapping("/{id}/values")
    public EvaluationDetail saveValues(@AuthenticationPrincipal AuthUser user, @PathVariable Long id,
                                       @Valid @RequestBody SaveValuesRequest request) {
        return evaluationService.saveValues(user, id, request);
    }

    @PostMapping("/{id}/submit")
    public EvaluationDetail submit(@AuthenticationPrincipal AuthUser user, @PathVariable Long id) {
        return evaluationService.submit(user, id);
    }
}
