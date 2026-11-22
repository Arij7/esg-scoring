package com.esg.platform.repository;

import com.esg.platform.model.Indicator;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface IndicatorRepository extends JpaRepository<Indicator, Long> {
    List<Indicator> findByActiveTrueOrderByPillarAscCodeAsc();
}
