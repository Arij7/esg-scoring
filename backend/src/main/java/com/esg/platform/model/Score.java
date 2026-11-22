package com.esg.platform.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "scores")
public class Score {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "evaluation_id", nullable = false, unique = true)
    private Evaluation evaluation;

    @Column(name = "score_e", nullable = false, precision = 5, scale = 2)
    private BigDecimal scoreE;

    @Column(name = "score_s", nullable = false, precision = 5, scale = 2)
    private BigDecimal scoreS;

    @Column(name = "score_g", nullable = false, precision = 5, scale = 2)
    private BigDecimal scoreG;

    @Column(name = "score_global", nullable = false, precision = 5, scale = 2)
    private BigDecimal scoreGlobal;

    @Column(name = "computed_at", nullable = false, updatable = false)
    private LocalDateTime computedAt;

    @PrePersist
    void onCreate() {
        if (computedAt == null) {
            computedAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public Evaluation getEvaluation() { return evaluation; }
    public void setEvaluation(Evaluation evaluation) { this.evaluation = evaluation; }
    public BigDecimal getScoreE() { return scoreE; }
    public void setScoreE(BigDecimal scoreE) { this.scoreE = scoreE; }
    public BigDecimal getScoreS() { return scoreS; }
    public void setScoreS(BigDecimal scoreS) { this.scoreS = scoreS; }
    public BigDecimal getScoreG() { return scoreG; }
    public void setScoreG(BigDecimal scoreG) { this.scoreG = scoreG; }
    public BigDecimal getScoreGlobal() { return scoreGlobal; }
    public void setScoreGlobal(BigDecimal scoreGlobal) { this.scoreGlobal = scoreGlobal; }
    public LocalDateTime getComputedAt() { return computedAt; }
}
