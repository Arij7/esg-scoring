package com.esg.platform.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "evaluations")
public class Evaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "company_id", nullable = false)
    private Company company;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "methodology_id", nullable = false)
    private Methodology methodology;

    @Column(name = "period", nullable = false)
    private Integer period;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false, length = 10)
    private EvaluationStatus status = EvaluationStatus.DRAFT;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    // Composition : les valeurs et le score disparaissent avec l'évaluation
    @OneToMany(mappedBy = "evaluation", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<IndicatorValue> values = new ArrayList<>();

    @OneToOne(mappedBy = "evaluation", cascade = CascadeType.ALL, orphanRemoval = true)
    private Score score;

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = LocalDateTime.now();
        }
    }

    public Long getId() { return id; }
    public Company getCompany() { return company; }
    public void setCompany(Company company) { this.company = company; }
    public Methodology getMethodology() { return methodology; }
    public void setMethodology(Methodology methodology) { this.methodology = methodology; }
    public Integer getPeriod() { return period; }
    public void setPeriod(Integer period) { this.period = period; }
    public EvaluationStatus getStatus() { return status; }
    public void setStatus(EvaluationStatus status) { this.status = status; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getCompletedAt() { return completedAt; }
    public void setCompletedAt(LocalDateTime completedAt) { this.completedAt = completedAt; }
    public List<IndicatorValue> getValues() { return values; }
    public Score getScore() { return score; }

    public void setScore(Score score) {
        this.score = score;
        if (score != null) {
            score.setEvaluation(this);
        }
    }

    public void addValue(IndicatorValue value) {
        values.add(value);
        value.setEvaluation(this);
    }
}
