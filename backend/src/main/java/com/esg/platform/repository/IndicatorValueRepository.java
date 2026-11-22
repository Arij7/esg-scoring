package com.esg.platform.repository;

import com.esg.platform.model.IndicatorValue;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IndicatorValueRepository extends JpaRepository<IndicatorValue, Long> {
    List<IndicatorValue> findByEvaluation_Id(Long evaluationId);
}
