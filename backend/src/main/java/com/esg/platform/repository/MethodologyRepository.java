package com.esg.platform.repository;

import com.esg.platform.model.Methodology;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MethodologyRepository extends JpaRepository<Methodology, Long> {
    Optional<Methodology> findByActiveTrue();
}
